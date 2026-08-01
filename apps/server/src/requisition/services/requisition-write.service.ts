import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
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
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApproveRequisitionDto } from '../dto/approve-requisition.dto';
import { ReassignHandlersDto } from '../dto/reassign-handlers.dto';
import { UpdateEtaDateDto } from '../dto/update-eta-date.dto';
import { syncRequisitionAccess } from '../utils/sync-requisition-access';

@Injectable()
export class RequisitionWriteService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	// ── Status transitions ───────────────────────────────────────────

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
			this.prisma.requisitionLineItem.updateMany({
				where: {
					requisitionId: id,
					status: RequisitionLineItemStatus.RETURNED,
				},
				data: {
					status: RequisitionLineItemStatus.PENDING_APPROVAL,
					rejectionReason: null,
					fmApprovedAt: null,
					phApprovedAt: null,
				},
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

			// Line items stay PENDING_APPROVAL here — they're only marked
			// APPROVED once the Purchase Head actually approves below, not
			// just because the Factory Manager signed off on the requisition.
			await this.prisma.requisition.update({
				where: { id },
				data: {
					status: RequisitionStatus.PENDING_PH,
					factoryManagerId: userId,
					factoryManagerDecision: 'APPROVED',
					factoryManagerActionAt: new Date(),
				},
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

			let handlerName: string | undefined;
			if (dto?.handlerId) {
				const handler = await this.prisma.user.findUnique({
					where: { id: dto.handlerId },
					select: { name: true, designation: true },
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
				handlerName = handler.name;
			} else {
				throw new BadRequestException('Procurement handler is required');
			}

			const activeLines = await this.prisma.requisitionLineItem.findMany({
				where: {
					requisitionId: id,
					status: { not: RequisitionLineItemStatus.CANCELLED },
				},
				select: { id: true, itemName: true },
			});

			const assignmentsByLine = new Map(
				(dto.lineAssignments ?? []).map((a) => [a.lineId, a])
			);

			// Per-line handler overrides get their own audit entries below -
			// resolve names for any handler distinct from the requisition-level
			// default so the trail shows who actually owns each line.
			const overrideHandlerIds = [
				...new Set(
					activeLines
						.map((line) => assignmentsByLine.get(line.id)?.handlerId)
						.filter((hid): hid is string => !!hid && hid !== dto.handlerId)
				),
			];
			const overrideHandlers = overrideHandlerIds.length
				? await this.prisma.user.findMany({
						where: { id: { in: overrideHandlerIds } },
						select: { id: true, name: true },
					})
				: [];
			const overrideHandlerNameById = new Map(
				overrideHandlers.map((h) => [h.id, h.name])
			);

			const missing = activeLines.filter(
				(line) => !assignmentsByLine.get(line.id)?.purchaseType
			);
			if (missing.length > 0) {
				throw new BadRequestException(
					'Every line item must have a purchase type (Local or Import) selected'
				);
			}

			await this.prisma.$transaction(async (tx) => {
				await tx.requisition.update({
					where: { id },
					data: {
						status: RequisitionStatus.SOURCING,
						purchaseHeadDecision: 'APPROVED',
						purchaseHeadActionAt: new Date(),
						purchaseHeadComments: dto?.notes || null,
						procurementHandlerId: dto.handlerId,
					},
				});

				for (const line of activeLines) {
					const assignment = assignmentsByLine.get(line.id);
					await tx.requisitionLineItem.update({
						where: { id: line.id },
						data: {
							status: RequisitionLineItemStatus.APPROVED,
							handlerId: assignment?.handlerId ?? dto.handlerId,
							purchaseType: assignment?.purchaseType,
							phApprovedAt: new Date(),
						},
					});
				}

				await syncRequisitionAccess(tx, id);
			});

			const changes: AuditFieldChange[] = [
				{
					field: 'status',
					from: getRequisitionStatusLabel(RequisitionStatusEnum.PENDING_PH),
					to: getRequisitionStatusLabel(RequisitionStatusEnum.SOURCING),
				},
				{ field: 'purchaseHeadDecision', from: null, to: 'APPROVED' },
				{ field: 'procurementHandler', from: null, to: handlerName ?? null },
			];
			if (dto.notes) {
				changes.push({
					field: 'purchaseHeadComments',
					from: null,
					to: dto.notes,
				});
			}

			// Line items assigned to a handler other than the requisition-level
			// default get their own audit line so per-item routing is visible,
			// not just the top-level "Procurement handler" field.
			for (const line of activeLines) {
				const overrideHandlerId = assignmentsByLine.get(line.id)?.handlerId;
				if (!overrideHandlerId || overrideHandlerId === dto.handlerId) continue;
				changes.push({
					field: `line.${line.id}.handler`,
					from: null,
					to: `${line.itemName} → ${overrideHandlerNameById.get(overrideHandlerId) ?? 'Unknown'}`,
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

	// ── Post-approval reassignment ────────────────────────────────────

	async reassignHandlers(id: string, userId: string, dto: ReassignHandlersDto) {
		const requisition = await this.findRequisitionOrThrow(id);

		// Only the Purchase Head or the requisition's default Procurement
		// Handler can reassign - a line-level handler who was just handed a
		// specific item isn't allowed to hand it off again to someone else.
		const isAssigned =
			userId === requisition.purchaseHeadId ||
			userId === requisition.procurementHandlerId;

		if (!isAssigned) {
			throw new ForbiddenException(
				'Only the Purchase Head or an assigned Procurement Handler can reassign handlers'
			);
		}

		const reassignableStatuses: RequisitionStatus[] = [
			RequisitionStatus.SOURCING,
			RequisitionStatus.COMPARISON,
			RequisitionStatus.ORDERED,
		];
		if (!reassignableStatuses.includes(requisition.status)) {
			throw new BadRequestException(
				'Handlers can only be reassigned once sourcing has started'
			);
		}

		const newHandlerIds = [
			...new Set(
				dto.lineAssignments
					.map((a) => a.handlerId)
					.filter((handlerId): handlerId is string => !!handlerId)
			),
		];
		if (newHandlerIds.length > 0) {
			const handlers = await this.prisma.user.findMany({
				where: { id: { in: newHandlerIds } },
				select: { id: true, designation: true },
			});
			const handlersById = new Map(handlers.map((h) => [h.id, h]));

			for (const handlerId of newHandlerIds) {
				const handler = handlersById.get(handlerId);
				if (!handler) {
					throw new BadRequestException(
						`Procurement handler "${handlerId}" not found`
					);
				}
				if (
					handler.designation?.name !== DesignationNameEnum.PROCUREMENT_HANDLER
				) {
					throw new BadRequestException(
						`"${handler.id}" is not a Procurement Handler`
					);
				}
			}
		}

		const lineIds = dto.lineAssignments.map((a) => a.lineId);
		const lines = await this.prisma.requisitionLineItem.findMany({
			where: { id: { in: lineIds }, requisitionId: id },
			select: {
				id: true,
				itemName: true,
				purchaseType: true,
				handlerId: true,
				handler: { select: { id: true, name: true } },
				polines: {
					where: { purchaseOrder: { status: { not: 'CANCELLED' } } },
					select: { id: true },
					take: 1,
				},
				rfqLineItem: {
					select: { id: true, _count: { select: { rfqSupplierItems: true } } },
				},
			},
		});
		const linesById = new Map(lines.map((l) => [l.id, l]));

		const reassignedHandlerIds = [
			...new Set(
				dto.lineAssignments
					.filter((a) => a.handlerId !== undefined)
					.map((a) => a.handlerId)
					.filter((handlerId): handlerId is string => !!handlerId)
			),
		];
		const newHandlersById = new Map(
			(
				await this.prisma.user.findMany({
					where: { id: { in: reassignedHandlerIds } },
					select: { id: true, name: true },
				})
			).map((h) => [h.id, h])
		);

		await this.prisma.$transaction(async (tx) => {
			for (const assignment of dto.lineAssignments) {
				const line = linesById.get(assignment.lineId);
				if (!line) continue;

				const data: Prisma.RequisitionLineItemUpdateInput = {};

				if (assignment.handlerId !== undefined) {
					data.handler = assignment.handlerId
						? { connect: { id: assignment.handlerId } }
						: { disconnect: true };
				}

				if (
					assignment.purchaseType &&
					assignment.purchaseType !== line.purchaseType
				) {
					const isLocked =
						line.purchaseType === 'IMPORT'
							? (line.rfqLineItem?._count.rfqSupplierItems ?? 0) > 0
							: line.purchaseType === 'LOCAL'
								? line.polines.length > 0
								: false;

					if (isLocked) {
						throw new BadRequestException(
							`"${line.itemName}" can no longer be reassigned — sourcing or a PO already exists for it`
						);
					}

					data.purchaseType = assignment.purchaseType;

					// Import → Local: drop the now-unused RFQ line (safe — no
					// supplier quotes exist on it, checked above).
					if (assignment.purchaseType === 'LOCAL' && line.rfqLineItem) {
						await tx.rfqLineItem.delete({
							where: { id: line.rfqLineItem.id },
						});
					}

					// Local → Import: attach this line to the existing RFQ, if
					// one has already been created for this requisition and
					// it doesn't already have an RFQ line (itemId is unique).
					if (assignment.purchaseType === 'IMPORT' && !line.rfqLineItem) {
						const rfq = await tx.rfq.findUnique({
							where: { requisitionId: id },
							select: { id: true },
						});
						if (rfq) {
							await tx.rfqLineItem.create({
								data: { rfqId: rfq.id, itemId: line.id },
							});
						}
					}
				}

				if (Object.keys(data).length > 0) {
					await tx.requisitionLineItem.update({
						where: { id: line.id },
						data,
					});
				}
			}

			await syncRequisitionAccess(tx, id);
		});

		const changes: AuditFieldChange[] = dto.lineAssignments
			.filter((a) => a.handlerId !== undefined)
			.map((a) => {
				const line = linesById.get(a.lineId);
				const oldHandlerName = line?.handler?.name ?? 'Unassigned';
				const newHandlerName = a.handlerId
					? (newHandlersById.get(a.handlerId)?.name ?? a.handlerId)
					: 'Unassigned';
				return {
					field: `line.${a.lineId}.handler`,
					from: oldHandlerName,
					to: newHandlerName,
				};
			});

		if (changes.length > 0) {
			this.emitAudit({
				requestId: id,
				actorId: userId,
				activity: RequisitionAuditActivity.HANDLERS_REASSIGNED,
				changes,
				description: `Handlers reassigned for ${changes.length} line item(s)`,
			});
		}

		return { message: 'Handlers reassigned successfully' };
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

			await this.prisma.$transaction(async (tx) => {
				await tx.requisition.update({
					where: { id },
					data: {
						status: RequisitionStatus.REJECTED,
						purchaseHeadDecision: 'REJECTED',
						purchaseHeadComments: reason,
						purchaseHeadActionAt: new Date(),
					},
				});
				await syncRequisitionAccess(tx, id);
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

		await this.prisma.$transaction(async (tx) => {
			await tx.requisition.update({
				where: { id },
				data: {
					status: RequisitionStatus.NEEDS_REVISION,
					returnFrom: revisionConfig.designation,
					...revisionConfig.updateData(reason),
				},
			});
			await tx.requisitionRevisionThread.create({
				data: {
					requisitionId: id,
					userId,
					comments: reason,
					type: RequisitionStatus.NEEDS_REVISION,
				},
			});
			await syncRequisitionAccess(tx, id);
		});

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

		const line = await this.prisma.requisitionLineItem.findFirst({
			where: { id: lineId, requisitionId },
			select: { itemName: true },
		});

		const isFmStage = requisition.status === RequisitionStatus.PENDING_FM;

		await this.prisma.$transaction(async (tx) => {
			await tx.requisitionLineItem.update({
				where: { id: lineId },
				data: {
					status: RequisitionLineItemStatus.APPROVED,
					...(isFmStage
						? { fmApprovedAt: new Date() }
						: { phApprovedAt: new Date() }),
				},
			});

			if (isFmStage) {
				await this.autoAdvanceIfAllApproved(requisitionId, tx);
			}
		});

		this.emitAudit({
			requestId: requisitionId,
			actorId: userId,
			activity: RequisitionAuditActivity.LINE_ITEM_APPROVED,
			changes: [{ field: 'item', from: null, to: line?.itemName ?? lineId }],
			description: line?.itemName
				? `Line item approved — ${line.itemName}`
				: undefined,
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

		const isFmStage = requisition.status === RequisitionStatus.PENDING_FM;
		const designation = isFmStage
			? DesignationNameEnum.FACTORY_MANAGER
			: DesignationNameEnum.PURCHASE_HEAD;
		const comment = reason || 'Line item returned for revision';

		const line = await this.prisma.requisitionLineItem.findFirst({
			where: { id: lineId, requisitionId },
			select: { itemName: true },
		});

		await this.prisma.$transaction(async (tx) => {
			await tx.requisitionLineItem.update({
				where: { id: lineId },
				data: {
					rejectionReason: reason || null,
					status: RequisitionLineItemStatus.RETURNED,
					fmApprovedAt: null,
					phApprovedAt: null,
				},
			});

			await tx.requisition.update({
				where: { id: requisitionId },
				data: {
					status: RequisitionStatus.NEEDS_REVISION,
					returnFrom: designation,
					...(isFmStage
						? {
								factoryManagerDecision: RequisitionStatus.NEEDS_REVISION,
								factoryManagerComments: comment,
								factoryManagerActionAt: new Date(),
							}
						: {
								purchaseHeadDecision: RequisitionStatus.NEEDS_REVISION,
								purchaseHeadComments: comment,
								purchaseHeadActionAt: new Date(),
							}),
				},
			});

			await tx.requisitionRevisionThread.create({
				data: {
					requisitionId,
					userId,
					comments: comment,
					type: RequisitionStatus.NEEDS_REVISION,
				},
			});

			await syncRequisitionAccess(tx, requisitionId);
		});

		this.emitAudit({
			requestId: requisitionId,
			actorId: userId,
			activity: RequisitionAuditActivity.LINE_ITEM_RETURNED,
			changes: [
				{ field: 'item', from: null, to: line?.itemName ?? lineId },
				{ field: 'reason', from: null, to: comment },
			],
			description: line?.itemName
				? `Line item returned — ${line.itemName}: ${comment}`
				: comment,
		});

		return { message: 'Line item returned for revision' };
	}

	async cancelLineItem(requisitionId: string, lineId: string, userId: string) {
		const requisition = await this.findRequisitionOrThrow(requisitionId);

		const line = await this.prisma.requisitionLineItem.findFirst({
			where: { id: lineId, requisitionId },
			select: {
				handlerId: true,
				itemName: true,
				polines: {
					where: { purchaseOrder: { status: { not: 'CANCELLED' } } },
					select: {
						id: true,
						purchaseOrderId: true,
						purchaseOrder: { select: { status: true } },
					},
					take: 1,
				},
				rfqLineItem: { select: { id: true } },
			},
		});
		if (!line) {
			throw new NotFoundException('Line item not found for this requisition');
		}
		const activePoline = line.polines[0] ?? null;

		const isAuthorized =
			requisition.requestedById === userId ||
			requisition.purchaseHeadId === userId ||
			requisition.factoryManagerId === userId ||
			requisition.procurementHandlerId === userId ||
			line.handlerId === userId;

		if (!isAuthorized) {
			throw new ForbiddenException(
				'Only the requester, purchase head, factory manager, or assigned handler can cancel this line item'
			);
		}

		const poStatus = activePoline?.purchaseOrder?.status;
		if (poStatus === 'SENT' || poStatus === 'ACKNOWLEDGED') {
			throw new BadRequestException(
				'This line item cannot be cancelled once its purchase order has been sent to the supplier'
			);
		}

		await this.prisma.$transaction(async (tx) => {
			// Cancelling a line no longer deletes its RfqLineItem/POLineItem -
			// that data is kept as read-only history (surfaced in the Sourcing,
			// Quote Comparison and PO tabs, filtered out of the *active* views
			// but still visible once the whole requisition is cancelled). Only
			// the requisition line itself flips to CANCELLED below.
			if (activePoline) {
				const activeSiblingLines = await tx.pOLineItem.count({
					where: {
						purchaseOrderId: activePoline.purchaseOrderId,
						id: { not: activePoline.id },
						requisitionLine: {
							status: { not: RequisitionLineItemStatus.CANCELLED },
						},
					},
				});
				if (activeSiblingLines === 0) {
					await tx.purchaseOrder.update({
						where: { id: activePoline.purchaseOrderId },
						data: { status: 'CANCELLED' },
					});
				}
			}
			if (line.rfqLineItem) {
				// The requisition flips SOURCING -> COMPARISON the moment any
				// item gets a quote logged. If this cancelled line was the
				// only one with a quote, drop back to SOURCING so the
				// requisition doesn't stay stuck showing "Comparing quotes"
				// for items that were never actually compared.
				if (requisition.status === RequisitionStatus.COMPARISON) {
					const hasRespondedSupplier = await tx.rfqSupplier.findFirst({
						where: {
							rfq: { requisitionId },
							selectionStatus: 'RESPONDED',
						},
						select: { id: true },
					});
					if (!hasRespondedSupplier) {
						await tx.requisition.update({
							where: { id: requisitionId },
							data: { status: RequisitionStatus.SOURCING },
						});
					}
				}
			}
			await tx.requisitionLineItem.update({
				where: { id: lineId },
				data: { status: RequisitionLineItemStatus.CANCELLED },
			});
			await syncRequisitionAccess(tx, requisitionId);
		});

		await this.autoWithdrawIfAllTerminal(requisitionId);

		this.emitAudit({
			requestId: requisitionId,
			actorId: userId,
			activity: RequisitionAuditActivity.LINE_ITEM_CANCELLED,
			changes: [{ field: 'item', from: null, to: line.itemName }],
			description: `Line item cancelled — ${line.itemName}`,
		});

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

	private async autoWithdrawIfAllTerminal(requisitionId: string) {
		const lines = await this.prisma.requisitionLineItem.findMany({
			where: { requisitionId },
			select: { status: true },
		});

		const allCancelled =
			lines.length > 0 &&
			lines.every((l) => l.status === RequisitionLineItemStatus.CANCELLED);

		if (allCancelled) {
			await this.prisma.requisition.update({
				where: { id: requisitionId },
				data: { status: RequisitionStatus.CANCELLED },
			});
		}
	}

	private emitAudit(params: {
		requestId: string;
		actorId: string;
		activity: RequisitionAuditActivity;
		changes?: AuditFieldChange[];
		description?: string;
	}) {
		this.auditEmitter.emit({
			entity: AuditLogCategory.REQUEST,
			activity: params.activity,
			requestId: params.requestId,
			performedByUserId: params.actorId,
			meta: params.changes,
			description: params.description,
		});
	}
}
