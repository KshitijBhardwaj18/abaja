import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
	AuditLogCategory,
	type Prisma,
	Requisition,
	RequisitionLineItemStatus,
	RequisitionStatus,
} from '@repo/db';
import {
	DesignationNameEnum,
	RequisitionAuditActivity,
	RequisitionStatusEnum,
} from '@repo/enums';
import type { AuditFieldChange } from '@repo/types';
import { getRequisitionStatusLabel } from '@repo/utils';
import { AuditEvents } from 'src/audit-logs/audit-logs.events';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApproveRequisitionDto } from '../dto/approve-requisition.dto';
import { UpdateEtaDateDto } from '../dto/update-eta-date.dto';

@Injectable()
export class RequisitionWriteService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly eventEmitter: EventEmitter2
	) {}

	// ── Status transitions ───────────────────────────────────────────

	async submitRequisition(id: string) {
		const requisition = await this.findRequisitionOrThrow(id);

		if (requisition.status !== RequisitionStatus.DRAFT) {
			throw new BadRequestException('Only draft requisitions can be submitted');
		}

		const organisation = requisition.organisationId
			? await this.prisma.organisation.findUnique({
					where: { id: requisition.organisationId },
					select: { isFMApprovalRequired: true },
				})
			: null;

		const status = organisation?.isFMApprovalRequired
			? RequisitionStatus.PENDING_FM
			: RequisitionStatus.PENDING_PH;

		await this.prisma.requisition.update({
			where: { id },
			data: { status },
		});

		this.emitAudit({
			requestId: id,
			actorId: requisition.requestedById,
			activity: RequisitionAuditActivity.SUBMITTED,
			changes: [
				{
					field: 'status',
					from: getRequisitionStatusLabel(
						requisition.status as RequisitionStatusEnum
					),
					to: getRequisitionStatusLabel(status as RequisitionStatusEnum),
				},
			],
		});

		return { message: 'Requisition submitted successfully' };
	}

	async reSubmitRequisition(id: string, userId: string) {
		const requisition = await this.findRequisitionOrThrow(id);

		if (requisition.status !== RequisitionStatus.NEEDS_REVISION) {
			throw new BadRequestException(
				'This requisition is not in needs revision status'
			);
		}

		const status =
			requisition.returnFrom === DesignationNameEnum.FACTORY_MANAGER
				? RequisitionStatus.PENDING_FM
				: RequisitionStatus.PENDING_PH;

		await this.prisma.$transaction([
			this.prisma.requisition.update({
				where: { id },
				data: { status },
			}),
			this.prisma.requisitionRevisionThread.create({
				data: {
					requisitionId: id,
					userId,
					comments: 'Returned items addressed',
					type: 'RESUBMITTED',
				},
			}),
		]);

		this.emitAudit({
			requestId: id,
			actorId: userId,
			activity: RequisitionAuditActivity.RESUBMITTED,
			changes: [
				{
					field: 'status',
					from: getRequisitionStatusLabel(
						requisition.status as RequisitionStatusEnum
					),
					to: getRequisitionStatusLabel(status as RequisitionStatusEnum),
				},
			],
		});

		return { message: 'Requisition re-submitted successfully' };
	}

	// ── Approval / rejection / revision ──────────────────────────────

	async approve(id: string, userId: string, dto?: ApproveRequisitionDto) {
		const requisition = await this.findRequisitionOrThrow(id);
		const designationName = await this.getUserDesignationName(userId);

		if (requisition.status === RequisitionStatus.PENDING_FM) {
			if (designationName !== DesignationNameEnum.FACTORY_MANAGER) {
				throw new ForbiddenException(
					'Only the Factory Manager can approve this requisition'
				);
			}

			if (
				requisition.factoryManagerId &&
				userId !== requisition.factoryManagerId
			) {
				throw new ForbiddenException(
					'You can only approve your own requisition as a factory manager'
				);
			}

			await this.prisma.$transaction(async (tx) => {
				await tx.requisition.update({
					where: { id },
					data: {
						status: RequisitionStatus.PENDING_PH,
						factoryManagerId: userId,
						factoryManagerDecision: 'APPROVED',
						factoryManagerActionAt: new Date(),
					},
				});
				await tx.requisitionLineItem.updateMany({
					where: {
						requisitionId: id,
						status: { not: RequisitionLineItemStatus.CANCELLED },
					},
					data: { status: RequisitionLineItemStatus.APPROVED },
				});
			});

			this.emitAudit({
				requestId: id,
				actorId: userId,
				activity: RequisitionAuditActivity.FM_APPROVED,
				changes: [
					{
						field: 'status',
						from: getRequisitionStatusLabel(RequisitionStatusEnum.PENDING_FM),
						to: getRequisitionStatusLabel(RequisitionStatusEnum.PENDING_PH),
					},
					{ field: 'factoryManagerDecision', from: null, to: 'APPROVED' },
				],
			});

			return { message: 'Requisition approved successfully' };
		}

		if (requisition.status === RequisitionStatus.PENDING_PH) {
			if (designationName !== DesignationNameEnum.PURCHASE_HEAD) {
				throw new ForbiddenException(
					'Only the Purchase Head can approve this requisition'
				);
			}

			if (requisition.purchaseHeadId && userId !== requisition.purchaseHeadId) {
				throw new ForbiddenException(
					'You can only approve your own requisition as a purchase head'
				);
			}

			if (dto?.handlerId) {
				const handler = await this.prisma.user.findUnique({
					where: { id: dto.handlerId },
					select: { designation: true },
				});

				if (!handler) {
					throw new BadRequestException('Procurement handler not found');
				}

				if (
					handler?.designation?.name !== DesignationNameEnum.PROCUREMENT_HANDLER
				) {
					throw new BadRequestException(
						'Selected user is not a Procurement Handler'
					);
				}
			} else {
				throw new BadRequestException('Procurement handler is required');
			}

			if (!dto.purchaseType) {
				throw new BadRequestException('Purchase type is required');
			}

			await this.prisma.$transaction(async (tx) => {
				await tx.requisition.update({
					where: { id },
					data: {
						status: RequisitionStatus.SOURCING,
						purchaseHeadDecision: 'APPROVED',
						purchaseHeadActionAt: new Date(),
						purchaseHeadComments: dto?.notes || null,
						purchaseType: dto.purchaseType,
						procurementHandler1Id: dto.handlerId,
					},
				});

				await tx.requisitionLineItem.updateMany({
					where: {
						requisitionId: id,
						status: { not: RequisitionLineItemStatus.CANCELLED },
					},
					data: {
						status: RequisitionLineItemStatus.APPROVED,
						handlerId: dto.handlerId,
					},
				});

				if (dto.lineHandlers?.length) {
					for (const lh of dto.lineHandlers) {
						await tx.requisitionLineItem.update({
							where: { id: lh.lineId },
							data: { handlerId: lh.handlerId },
						});
					}
				}
			});

			const changes: AuditFieldChange[] = [
				{
					field: 'status',
					from: getRequisitionStatusLabel(RequisitionStatusEnum.PENDING_PH),
					to: getRequisitionStatusLabel(RequisitionStatusEnum.SOURCING),
				},
				{ field: 'purchaseHeadDecision', from: null, to: 'APPROVED' },
				{ field: 'purchaseType', from: null, to: dto.purchaseType },
				{ field: 'procurementHandler', from: null, to: dto.handlerId },
			];
			if (dto.notes) {
				changes.push({
					field: 'purchaseHeadComments',
					from: null,
					to: dto.notes,
				});
			}

			this.emitAudit({
				requestId: id,
				actorId: userId,
				activity: RequisitionAuditActivity.PH_APPROVED,
				changes,
			});

			return {
				message: 'Requisition approved and handler assigned successfully',
			};
		}

		throw new BadRequestException(
			'This requisition is not awaiting approval at this stage'
		);
	}

	async reject(id: string, userId: string, reason: string) {
		const requisition = await this.findRequisitionOrThrow(id);
		const designationName = await this.getUserDesignationName(userId);

		if (requisition.status === RequisitionStatus.PENDING_FM) {
			throw new BadRequestException(
				'This requisition is not awaiting purchase head approval at this stage'
			);
		}

		if (requisition.status === RequisitionStatus.PENDING_PH) {
			if (designationName !== DesignationNameEnum.PURCHASE_HEAD) {
				throw new ForbiddenException(
					'Only the Purchase Head can reject this requisition'
				);
			}

			if (userId !== requisition.purchaseHeadId) {
				throw new ForbiddenException(
					'You can only reject your own requisition as a purchase head'
				);
			}

			await this.prisma.requisition.update({
				where: { id },
				data: {
					status: RequisitionStatus.REJECTED,
					purchaseHeadDecision: 'REJECTED',
					purchaseHeadComments: reason,
					purchaseHeadActionAt: new Date(),
				},
			});

			this.emitAudit({
				requestId: id,
				actorId: userId,
				activity: RequisitionAuditActivity.REJECTED,
				changes: [
					{
						field: 'status',
						from: getRequisitionStatusLabel(RequisitionStatusEnum.PENDING_PH),
						to: getRequisitionStatusLabel(RequisitionStatusEnum.REJECTED),
					},
					{ field: 'reason', from: null, to: reason },
				],
			});

			return { message: 'Requisition rejected successfully' };
		}

		throw new BadRequestException(
			'This requisition is not awaiting approval at this stage'
		);
	}

	async requestRevision(id: string, userId: string, reason: string) {
		const requisition = await this.findRequisitionOrThrow(id);
		const designationName = await this.getUserDesignationName(userId);

		const revisionConfig = this.getRevisionConfig(
			requisition,
			userId,
			designationName
		);

		await this.prisma.$transaction([
			this.prisma.requisition.update({
				where: { id },
				data: {
					status: RequisitionStatus.NEEDS_REVISION,
					returnFrom: revisionConfig.designation,
					...revisionConfig.updateData(reason),
				},
			}),
			this.prisma.requisitionRevisionThread.create({
				data: {
					requisitionId: id,
					userId,
					comments: reason,
					type: RequisitionStatus.NEEDS_REVISION,
				},
			}),
		]);

		this.emitAudit({
			requestId: id,
			actorId: userId,
			activity: RequisitionAuditActivity.NEEDS_REVISION,
			changes: [
				{
					field: 'status',
					from: getRequisitionStatusLabel(
						requisition.status as RequisitionStatusEnum
					),
					to: getRequisitionStatusLabel(RequisitionStatusEnum.NEEDS_REVISION),
				},
				{ field: 'returnFrom', from: null, to: revisionConfig.designation },
				{ field: 'reason', from: null, to: reason },
			],
		});

		return { message: 'Revision requested successfully' };
	}

	async addRevisionComment(id: string, userId: string, comments: string) {
		const requisition = await this.findRequisitionOrThrow(id);

		if (
			requisition.requestedById !== userId &&
			requisition.purchaseHeadId !== userId &&
			requisition.factoryManagerId !== userId
		) {
			throw new ForbiddenException(
				'Only the requester, purchase head, or factory manager can add revision comments'
			);
		}

		await this.prisma.requisitionRevisionThread.create({
			data: {
				requisitionId: id,
				userId,
				comments,
				type: 'COMMENT',
			},
		});

		this.emitAudit({
			requestId: id,
			actorId: userId,
			activity: RequisitionAuditActivity.COMMENT_ADDED,
			changes: [{ field: 'comment', from: null, to: comments }],
		});

		return { message: 'Comment added successfully' };
	}

	// ── Line item actions ────────────────────────────────────────────

	async approveLineItem(requisitionId: string, lineId: string, userId: string) {
		const requisition = await this.findRequisitionOrThrow(requisitionId);
		this.assertApprover(requisition, userId);
		this.assertLineItemActionAllowed(requisition);

		await this.prisma.$transaction(async (tx) => {
			await tx.requisitionLineItem.update({
				where: { id: lineId },
				data: { status: RequisitionLineItemStatus.APPROVED },
			});

			if (requisition.status === RequisitionStatus.PENDING_FM) {
				await this.autoAdvanceIfAllApproved(requisitionId, tx);
			}
		});

		return { message: 'Line item approved' };
	}

	async returnLineItem(
		requisitionId: string,
		lineId: string,
		userId: string,
		reason?: string
	) {
		const requisition = await this.findRequisitionOrThrow(requisitionId);
		this.assertApprover(requisition, userId);
		this.assertLineItemActionAllowed(requisition);

		await this.prisma.requisitionLineItem.update({
			where: { id: lineId },
			data: {
				rejectionReason: reason || null,
				status: RequisitionLineItemStatus.RETURNED,
			},
		});

		return { message: 'Line item returned for revision' };
	}

	async cancelLineItem(requisitionId: string, lineId: string, userId: string) {
		const requisition = await this.findRequisitionOrThrow(requisitionId);
		const designationName = await this.getUserDesignationName(userId);

		if (
			designationName !== DesignationNameEnum.REQUESTER &&
			designationName !== DesignationNameEnum.PURCHASE_HEAD
		) {
			throw new ForbiddenException(
				'Only the requester or purchase head can cancel a line item'
			);
		}

		if (
			requisition.requestedById !== userId &&
			requisition.purchaseHeadId !== userId
		) {
			throw new ForbiddenException(
				'You are not authorized to cancel this line item'
			);
		}

		this.assertLineItemActionAllowed(requisition);

		await this.prisma.requisitionLineItem.update({
			where: { id: lineId },
			data: { status: RequisitionLineItemStatus.CANCELLED },
		});

		await this.autoWithdrawIfAllTerminal(requisitionId, designationName);

		return { message: 'Line item cancelled' };
	}

	// ── Field updates ────────────────────────────────────────────────

	async updateEtaDate(
		requisitionId: string,
		lineId: string,
		dto: UpdateEtaDateDto,
		userId: string
	) {
		const line = await this.prisma.requisitionLineItem.findFirst({
			where: { id: lineId, requisitionId },
			select: { id: true, itemName: true, etaDate: true },
		});

		if (!line) {
			throw new NotFoundException('Line item not found for this requisition');
		}

		const etaDate = dto.etaDate ? new Date(dto.etaDate) : null;
		if (etaDate && Number.isNaN(etaDate.getTime())) {
			throw new BadRequestException('ETA date must be a valid ISO 8601 date');
		}

		await this.prisma.requisitionLineItem.update({
			where: { id: lineId },
			data: { etaDate },
		});

		this.emitAudit({
			requestId: requisitionId,
			actorId: userId,
			activity: RequisitionAuditActivity.ETA_UPDATED,
			changes: [
				{
					field: `etaDate`,
					from: line.etaDate ? line.etaDate.toISOString().split('T')[0] : null,
					to: etaDate ? etaDate.toISOString().split('T')[0] : null,
				},
				{ field: 'item', from: null, to: line.itemName },
			],
		});

		return { message: 'ETA date updated' };
	}

	// ── Helpers ──────────────────────────────────────────────────────

	async findRequisitionOrThrow(id: string) {
		const requisition = await this.prisma.requisition.findFirst({
			where: { id },
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		return requisition;
	}

	async getUserDesignationName(userId: string): Promise<string | undefined> {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { designation: true },
		});

		return user?.designation?.name;
	}

	private getRevisionConfig(
		requisition: Requisition,
		userId: string,
		designationName?: string
	) {
		if (requisition.status === RequisitionStatus.PENDING_FM) {
			if (designationName !== DesignationNameEnum.FACTORY_MANAGER) {
				throw new ForbiddenException(
					'Only the Factory Manager can request revision for this requisition'
				);
			}

			if (userId !== requisition.factoryManagerId) {
				throw new ForbiddenException(
					'You can only request revision for your own requisition as a factory manager'
				);
			}

			return {
				designation: DesignationNameEnum.FACTORY_MANAGER,
				updateData: (reason: string) => ({
					factoryManagerDecision: RequisitionStatus.NEEDS_REVISION,
					factoryManagerComments: reason,
					factoryManagerActionAt: new Date(),
				}),
			};
		}

		if (requisition.status === RequisitionStatus.PENDING_PH) {
			if (designationName !== DesignationNameEnum.PURCHASE_HEAD) {
				throw new ForbiddenException(
					'Only the Purchase Head can request revision for this requisition'
				);
			}

			if (userId !== requisition.purchaseHeadId) {
				throw new ForbiddenException(
					'You can only request revision for your own requisition as a purchase head'
				);
			}

			return {
				designation: DesignationNameEnum.PURCHASE_HEAD,
				updateData: (reason: string) => ({
					purchaseHeadDecision: RequisitionStatus.NEEDS_REVISION,
					purchaseHeadComments: reason,
					purchaseHeadActionAt: new Date(),
				}),
			};
		}

		throw new BadRequestException(
			'This requisition is not awaiting revision at this stage'
		);
	}

	private assertLineItemActionAllowed(requisition: Requisition) {
		const allowed: RequisitionStatus[] = [
			RequisitionStatus.DRAFT,
			RequisitionStatus.PENDING_FM,
			RequisitionStatus.PENDING_PH,
			RequisitionStatus.NEEDS_REVISION,
		];
		if (!allowed.includes(requisition.status)) {
			throw new BadRequestException(
				'Line item actions are only allowed before sourcing begins'
			);
		}
	}

	private assertApprover(requisition: Requisition, userId: string) {
		const isFM =
			requisition.status === RequisitionStatus.PENDING_FM &&
			requisition.factoryManagerId === userId;
		const isPH =
			requisition.status === RequisitionStatus.PENDING_PH &&
			requisition.purchaseHeadId === userId;

		if (!isFM && !isPH) {
			throw new ForbiddenException(
				'You are not the assigned approver for this requisition'
			);
		}
	}

	private async autoAdvanceIfAllApproved(
		requisitionId: string,
		tx: Prisma.TransactionClient
	) {
		const lines = await tx.requisitionLineItem.findMany({
			where: { requisitionId },
			select: { status: true },
		});

		const activeLines = lines.filter(
			(l) => l.status !== RequisitionLineItemStatus.CANCELLED
		);

		const allApproved =
			activeLines.length > 0 &&
			activeLines.every((l) => l.status === RequisitionLineItemStatus.APPROVED);

		if (allApproved) {
			await tx.requisition.update({
				where: { id: requisitionId },
				data: {
					status: RequisitionStatus.PENDING_PH,
					factoryManagerDecision: 'APPROVED',
					factoryManagerActionAt: new Date(),
				},
			});
		}
	}

	private async autoWithdrawIfAllTerminal(
		requisitionId: string,
		designationName: string
	) {
		const lines = await this.prisma.requisitionLineItem.findMany({
			where: { requisitionId },
			select: { status: true },
		});

		const allCancelled = lines.every(
			(l) => l.status === RequisitionLineItemStatus.CANCELLED
		);

		if (allCancelled && lines.length > 0) {
			if (designationName === DesignationNameEnum.PURCHASE_HEAD) {
				await this.prisma.requisition.update({
					where: { id: requisitionId },
					data: {
						status: RequisitionStatus.REJECTED,
						purchaseHeadDecision: 'REJECTED',
						purchaseHeadComments:
							'All line items cancelled by the purchase head',
						purchaseHeadActionAt: new Date(),
					},
				});
			} else {
				await this.prisma.requisition.update({
					where: { id: requisitionId },
					data: {
						status: RequisitionStatus.WITHDRAWN,
					},
				});
			}
		}
	}

	private emitAudit(params: {
		requestId: string;
		actorId: string;
		activity: RequisitionAuditActivity;
		changes?: AuditFieldChange[];
	}) {
		this.eventEmitter.emit(AuditEvents.LOG, {
			entity: AuditLogCategory.REQUEST,
			activity: params.activity,
			requestId: params.requestId,
			performedByUserId: params.actorId,
			meta: params.changes,
		});
	}
}
