import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
	AuditLogCategory,
	ItemStatus,
	ItemType,
	LineType,
	type Prisma,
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
import { ItemsService } from 'src/items/services/items.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { validate as isUUID } from 'uuid';
import type { CreateRequisitionDto } from '../dto/create-requisition.dto';
import type { UpdateRequisitionDto } from '../dto/update-requisition.dto';

@Injectable()
export class MainRequisitionWriteService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly itemsService: ItemsService,
		private readonly eventEmitter: EventEmitter2
	) {}

	private async generateRequisitionNumber(
		tx: Prisma.TransactionClient
	): Promise<string> {
		const now = new Date();
		const yy = String(now.getFullYear()).slice(-2);
		const mm = String(now.getMonth() + 1).padStart(2, '0');
		const dd = String(now.getDate()).padStart(2, '0');

		const startOfDay = new Date(now);
		startOfDay.setHours(0, 0, 0, 0);
		const endOfDay = new Date(now);
		endOfDay.setHours(23, 59, 59, 999);

		const countToday = await tx.requisition.count({
			where: { createdAt: { gte: startOfDay, lte: endOfDay } },
		});

		const seq = String(countToday + 1).padStart(4, '0');
		return `REQ-${yy}-${mm}${dd}-${seq}`;
	}

	private async resolveItem(
		line: Partial<CreateRequisitionDto['lines'][number]>,
		lineType: Prisma.RequisitionCreateInput['lineType'],
		tx: Prisma.TransactionClient
	): Promise<{ id: string; name: string }> {
		if (line.itemId && isUUID(line.itemId)) {
			const item = await tx.item.findUnique({
				where: { id: line.itemId },
				select: { id: true, name: true },
			});

			if (!item) {
				throw new BadRequestException(
					`Item with id "${line.itemId}" not found in master data`
				);
			}

			return item;
		}

		if (!line.category) {
			throw new BadRequestException(
				'Category is required to add a new item or service'
			);
		}

		const type =
			lineType === LineType.SERVICE ? ItemType.SERVICE : ItemType.ITEM;
		const code = await this.itemsService.generateCode(type, tx);

		const newItem = await tx.item.create({
			data: {
				type,
				name: line.itemId ?? '',
				code,
				uom: line.uom ?? '',
				categoryId: line.category ?? null,
				hsCode: line.hsCode ?? null,
				status: ItemStatus.PENDING_APPROVAL,
			},
			select: { id: true, name: true },
		});

		if (line.siteProductFor) {
			await tx.itemSite.create({
				data: {
					itemId: newItem.id,
					siteId: line.siteProductFor,
				},
			});
		}

		return newItem;
	}

	async createRequisition(dto: CreateRequisitionDto, userId: string) {
		const lineType = dto.lineType;

		if (!lineType) {
			throw new BadRequestException('At least one line item is required');
		}

		const result = await this.prisma.$transaction(async (tx) => {
			const resolvedItems = new Map<number, { id: string; name: string }>();
			for (let i = 0; i < dto.lines.length; i++) {
				const item = await this.resolveItem(dto.lines[i], lineType, tx);
				resolvedItems.set(i, item);
			}

			const [purchaseHead, factoryManager] = await Promise.all([
				tx.user.findFirst({
					where: {
						designation: { name: DesignationNameEnum.PURCHASE_HEAD },
					},
				}),
				tx.user.findFirst({
					where: {
						designation: { name: DesignationNameEnum.FACTORY_MANAGER },
					},
				}),
			]);

			let status: RequisitionStatus = RequisitionStatus.DRAFT;

			if (!dto.isDraft) {
				const organisation = dto.departmentId
					? await tx.organisation.findUnique({
							where: { id: dto.departmentId },
							select: { isFMApprovalRequired: true },
						})
					: null;

				if (organisation?.isFMApprovalRequired && !factoryManager) {
					throw new BadRequestException(
						'Factory manager is required to submit a request to a department that requires FM approval'
					);
				}

				status = organisation?.isFMApprovalRequired
					? RequisitionStatus.PENDING_FM
					: RequisitionStatus.PENDING_PH;
			}

			const requisitionNumber = await this.generateRequisitionNumber(tx);

			const requisition = await tx.requisition.create({
				data: {
					requisitionNumber,
					lineType,
					requestedById: userId,
					dateOfRequest: new Date(),
					status,
					purchaseHeadId: purchaseHead?.id ?? null,
					factoryManagerId: factoryManager?.id ?? null,
					isoFormNo: dto.isoFormNo,
					remarks: dto.remarks,
					...(dto.departmentId && { organisationId: dto.departmentId }),
				},
			});

			// Create lines individually so we can map tempId → real id
			const lineMap: { tempId: string; id: string }[] = [];
			for (let i = 0; i < dto.lines.length; i++) {
				const line = dto.lines[i];
				const resolved = resolvedItems.get(i)!;
				const created = await tx.requisitionLineItem.create({
					data: {
						requisitionId: requisition.id,
						itemId: resolved.id,
						itemName: resolved.name,
						itemDescription: line.itemDescription,
						itemCode: line.itemCodeReference,
						itemHSCode: line.hsCode,
						needByDate: new Date(line.needByDate),
						quantity: line.quantity,
						uom: line.uom,
						availableStock: line.availableStock ?? null,
						remarks: line.remarks,
						siteId: line.siteProductFor ?? null,
						categoryId: line.category ?? null,
					},
					select: { id: true },
				});

				if (line.tempId) {
					lineMap.push({ tempId: line.tempId, id: created.id });
				}
			}

			return {
				message: 'Requisition created successfully',
				id: requisition.id,
				lineMap,
			};
		});

		this.emitAudit({
			requestId: result.id,
			actorId: userId,
			activity: RequisitionAuditActivity.CREATED,
			changes: [
				{ field: 'lineType', from: null, to: dto.lineType },
				...(dto.departmentId
					? [{ field: 'departmentId', from: null, to: dto.departmentId }]
					: []),
				...(dto.remarks
					? [{ field: 'remarks', from: null, to: dto.remarks }]
					: []),
				{
					field: 'lines',
					from: null,
					to: `${dto.lines.length} line(s) added`,
				},
			],
		});

		return result;
	}

	async updateRequisition(
		id: string,
		dto: UpdateRequisitionDto,
		userId: string
	) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id },
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		const editableStatuses: RequisitionStatus[] = [
			RequisitionStatus.DRAFT,
			RequisitionStatus.NEEDS_REVISION,
		];

		if (!editableStatuses.includes(requisition.status)) {
			throw new BadRequestException(
				'Only draft or needs-revision requisitions can be edited'
			);
		}

		const lineType = requisition.lineType;
		const auditChanges: AuditFieldChange[] = [];

		const result = await this.prisma.$transaction(async (tx) => {
			// Re-fetch line IDs inside the transaction to avoid TOCTOU race
			const currentLines = await tx.requisitionLineItem.findMany({
				where: { requisitionId: id },
				select: { id: true, categoryId: true },
			});
			const existingIds = new Set(currentLines.map((l) => l.id));

			if (dto.deletedLineIds?.length) {
				for (const lineId of dto.deletedLineIds) {
					if (!existingIds.has(lineId)) {
						throw new BadRequestException(
							`Line item "${lineId}" does not belong to this requisition`
						);
					}
				}
				await tx.requisitionLineItem.deleteMany({
					where: {
						id: { in: dto.deletedLineIds },
						requisitionId: id,
					},
				});
				auditChanges.push({
					field: 'lines.deleted',
					from: dto.deletedLineIds.join(', '),
					to: null,
				});
			}

			// Process lines: update existing (only dirty fields), create new
			const lineMap: { tempId: string; id: string }[] = [];
			if (dto.lines?.length) {
				for (const line of dto.lines) {
					if (line.id) {
						// Existing line — build partial update from only provided fields
						const lineUpdate: Record<string, unknown> = {};

						if (line.itemId !== undefined) {
							if (!line.category) {
								const categoryId = currentLines.find(
									(l) => l.id === line.id
								)?.categoryId;
								if (categoryId) {
									line.category = categoryId;
								} else {
									continue;
								}
							}
							const resolved = await this.resolveItem(line, lineType, tx);
							lineUpdate.itemId = resolved.id;
							lineUpdate.itemName = resolved.name;
						}
						if (line.itemDescription !== undefined)
							lineUpdate.itemDescription = line.itemDescription || null;
						if (line.itemCodeReference !== undefined)
							lineUpdate.itemCode = line.itemCodeReference || null;
						if (line.hsCode !== undefined)
							lineUpdate.itemHSCode = line.hsCode || null;
						if (line.needByDate !== undefined)
							lineUpdate.needByDate = new Date(line.needByDate);
						if (line.quantity !== undefined)
							lineUpdate.quantity = line.quantity;
						if (line.uom !== undefined) lineUpdate.uom = line.uom;
						if (line.availableStock !== undefined)
							lineUpdate.availableStock = line.availableStock ?? null;
						if (line.remarks !== undefined)
							lineUpdate.remarks = line.remarks || null;
						if (line.siteProductFor !== undefined)
							lineUpdate.siteId = line.siteProductFor || null;
						if (line.category !== undefined)
							lineUpdate.categoryId = line.category || null;

						if (Object.keys(lineUpdate).length > 0) {
							await tx.requisitionLineItem.update({
								where: { id: line.id },
								data: lineUpdate,
							});
							for (const [field, value] of Object.entries(lineUpdate)) {
								auditChanges.push({
									field: `line.${line.id}.${field}`,
									from: null,
									to: value as string | number | null,
								});
							}
						}
					} else {
						const resolved = await this.resolveItem(line, lineType, tx);
						const newLine = await tx.requisitionLineItem.create({
							data: {
								requisitionId: id,
								itemId: resolved.id,
								itemName: resolved.name,
								itemDescription: line.itemDescription ?? null,
								itemCode: line.itemCodeReference ?? null,
								itemHSCode: line.hsCode ?? null,
								needByDate: new Date(line.needByDate!),
								quantity: line.quantity,
								uom: line.uom ?? '',
								availableStock: line.availableStock ?? null,
								remarks: line.remarks ?? null,
								siteId: line.siteProductFor ?? null,
								categoryId: line.category ?? null,
							},
							select: { id: true, itemName: true },
						});
						if (line.tempId) {
							lineMap.push({ tempId: line.tempId, id: newLine.id });
						}
						auditChanges.push({
							field: 'line.added',
							from: null,
							to: newLine.itemName,
						});
					}
				}
			}

			// Build header update — only include dirty fields
			const headerUpdate: Record<string, unknown> = {};
			if (dto.remarks !== undefined) headerUpdate.remarks = dto.remarks || null;
			if (dto.departmentId !== undefined)
				headerUpdate.organisationId = dto.departmentId;

			// Determine status transition
			if (
				requisition.status === RequisitionStatus.NEEDS_REVISION &&
				dto.departmentId &&
				dto.departmentId !== requisition.organisationId
			) {
				const orgId = dto.departmentId ?? requisition.organisationId;
				const organisation = orgId
					? await tx.organisation.findUnique({
							where: { id: orgId },
							select: { isFMApprovalRequired: true },
						})
					: null;

				headerUpdate.status = organisation?.isFMApprovalRequired
					? RequisitionStatus.PENDING_FM
					: RequisitionStatus.PENDING_PH;
			}

			if (Object.keys(headerUpdate).length > 0) {
				await tx.requisition.update({
					where: { id },
					data: headerUpdate,
				});
				for (const [field, value] of Object.entries(headerUpdate)) {
					auditChanges.push({
						field,
						from: requisition[field as keyof typeof requisition] as
							| string
							| null,
						to: value as string | null,
					});
				}
			}

			return {
				message: 'Requisition updated successfully',
				id,
				lineMap,
			};
		});

		if (auditChanges.length > 0) {
			this.emitAudit({
				requestId: id,
				actorId: userId,
				activity: RequisitionAuditActivity.UPDATED,
				changes: auditChanges,
			});
		}

		return result;
	}

	async duplicateRequisition(id: string, userId: string) {
		const original = await this.prisma.requisition.findUnique({
			where: { id },
			include: {
				lines: {
					select: {
						itemId: true,
						itemName: true,
						itemDescription: true,
						itemCode: true,
						itemHSCode: true,
						needByDate: true,
						quantity: true,
						uom: true,
						remarks: true,
						siteId: true,
						categoryId: true,
					},
				},
			},
		});

		if (!original) {
			throw new NotFoundException('Requisition not found');
		}

		const result = await this.prisma.$transaction(async (tx) => {
			const requisitionNumber = await this.generateRequisitionNumber(tx);

			const purchaseHead = await tx.user.findFirst({
				where: { designation: { name: DesignationNameEnum.PURCHASE_HEAD } },
			});

			const factoryManager = await tx.user.findFirst({
				where: { designation: { name: DesignationNameEnum.FACTORY_MANAGER } },
			});

			const newRequisition = await tx.requisition.create({
				data: {
					requisitionNumber,
					lineType: original.lineType,
					requestedById: original.requestedById,
					dateOfRequest: new Date(),
					status: RequisitionStatus.DRAFT,
					purchaseHeadId: purchaseHead?.id ?? null,
					factoryManagerId: factoryManager?.id ?? null,
					isoFormNo: original.isoFormNo,
					remarks: original.remarks,
					...(original.organisationId && {
						organisationId: original.organisationId,
					}),
					lines: {
						create: original.lines.map((line) => ({
							item: { connect: { id: line.itemId } },
							itemName: line.itemName,
							itemDescription: line.itemDescription,
							itemCode: line.itemCode,
							itemHSCode: line.itemHSCode,
							needByDate: line.needByDate,
							quantity: line.quantity,
							uom: line.uom,
							remarks: line.remarks,
							...(line.siteId && { site: { connect: { id: line.siteId } } }),
							...(line.categoryId && {
								category: { connect: { id: line.categoryId } },
							}),
						})),
					},
				},
				select: { id: true, requisitionNumber: true },
			});

			return newRequisition;
		});

		this.emitAudit({
			requestId: result.id,
			actorId: userId,
			activity: RequisitionAuditActivity.DUPLICATED,
			changes: [
				{
					field: 'duplicatedFrom',
					from: null,
					to: original.requisitionNumber,
				},
				{
					field: 'lines',
					from: null,
					to: `${original.lines.length} line(s) copied`,
				},
			],
		});

		return result;
	}

	async cancelRequisition(id: string, userId: string) {
		const requisition = await this.prisma.requisition.findFirst({
			where: { id },
		});

		if (!requisition) {
			throw new BadRequestException('Requisition not found');
		}

		if (requisition.requestedById !== userId) {
			throw new ForbiddenException('You can only cancel your own requisitions');
		}

		if (
			requisition.status !== RequisitionStatus.DRAFT &&
			requisition.status !== RequisitionStatus.PENDING_FM
		) {
			throw new BadRequestException(
				'Only draft or pending factory manager approval requisitions can be cancelled'
			);
		}

		await this.prisma.requisition.update({
			where: { id },
			data: { status: RequisitionStatus.WITHDRAWN },
		});

		this.emitAudit({
			requestId: id,
			actorId: userId,
			activity: RequisitionAuditActivity.CANCELLED,
			changes: [
				{
					field: 'status',
					from: getRequisitionStatusLabel(
						requisition.status as RequisitionStatusEnum
					),
					to: getRequisitionStatusLabel(RequisitionStatusEnum.WITHDRAWN),
				},
			],
		});

		return { message: 'Requisition withdrawn successfully' };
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
