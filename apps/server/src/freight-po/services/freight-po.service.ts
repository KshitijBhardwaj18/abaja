import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { FreightPurchaseOrderStatus, FreightRequestStatus } from '@repo/db';
import { ModeOfTransportEnum, ShipmentAuditActivity } from '@repo/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { ShipmentsAuditService } from 'src/shipments/services/shipments-audit.service';
import type { CreateFreightPoDto } from '../dto/create-freight-po.dto';
import type { SaveFreightPoDto } from '../dto/save-freight-po.dto';

@Injectable()
export class FreightPoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditService: ShipmentsAuditService
	) {}

	async getFreightPos(freightRequestId: string) {
		const [pos, cargoItems] = await Promise.all([
			this.prisma.freightPurchaseOrder.findMany({
				where: { freightRequestId },
				include: {
					freightSupplier: {
						include: { supplier: { select: { id: true, name: true } } },
					},
					items: {
						include: {
							freightRequestItem: {
								select: {
									id: true,
									description: true,
									quantity: true,
									uom: true,
								},
							},
						},
					},
				},
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.freightRequestItem.findMany({
				where: { freightRequestId },
				select: {
					id: true,
					description: true,
					quantity: true,
					uom: true,
					// A cancelled PO's item link stays as history - it must not keep
					// blocking this cargo item from being put on a fresh PO, same as
					// the goods PurchaseOrder's cancelled-line-item handling. Only
					// non-cancelled links count as "assigned".
					freightPurchaseOrderItems: {
						where: { freightPurchaseOrder: { status: { not: 'CANCELLED' } } },
						take: 1,
						select: { freightPurchaseOrderId: true },
					},
				},
			}),
		]);

		return {
			pos,
			cargoItems: cargoItems.map((item) => ({
				id: item.id,
				description: item.description,
				quantity: item.quantity,
				uom: item.uom,
				assignedPoId:
					item.freightPurchaseOrderItems[0]?.freightPurchaseOrderId ?? null,
			})),
		};
	}

	async createFreightPo(
		freightRequestId: string,
		dto: CreateFreightPoDto,
		actorId: string
	) {
		const freightRequest = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: {
				id: true,
				modeOfTransport: true,
				pol: true,
				pod: true,
				originCity: true,
				destinationCity: true,
				awardedSupplierId: true,
				awardedSupplier: {
					select: { id: true, paymentTerms: true },
				},
			},
		});

		if (!freightRequest) {
			throw new NotFoundException('Freight request not found');
		}

		if (!freightRequest.awardedSupplierId || !freightRequest.awardedSupplier) {
			throw new BadRequestException(
				'No awarded supplier on this freight request'
			);
		}

		const freightSupplierId = freightRequest.awardedSupplier.id;

		const existingItems = await this.prisma.freightPurchaseOrderItem.findMany({
			where: {
				freightRequestItemId: { in: dto.itemIds },
				freightPurchaseOrder: { status: { not: 'CANCELLED' } },
			},
			select: { freightRequestItemId: true },
		});

		if (existingItems.length > 0) {
			throw new BadRequestException(
				'One or more cargo items are already assigned to a PO'
			);
		}

		const validItems = await this.prisma.freightRequestItem.findMany({
			where: { id: { in: dto.itemIds }, freightRequestId },
			select: { id: true },
		});

		if (validItems.length !== dto.itemIds.length) {
			throw new BadRequestException(
				'One or more cargo items do not belong to this freight request'
			);
		}

		const poNumber = await this.generatePoNumber();

		const isSea =
			freightRequest.modeOfTransport === ModeOfTransportEnum.SEA ||
			freightRequest.modeOfTransport === ModeOfTransportEnum.AIR;
		const origin = isSea ? freightRequest.pol : freightRequest.originCity;
		const destination = isSea
			? freightRequest.pod
			: freightRequest.destinationCity;
		const autoSubject =
			origin && destination ? `Freight: ${origin} → ${destination}` : null;

		const po = await this.prisma.freightPurchaseOrder.create({
			data: {
				poNumber,
				freightRequestId,
				freightSupplierId,
				subject: autoSubject,
				paymentTerms: freightRequest.awardedSupplier?.paymentTerms,
				items: {
					create: dto.itemIds.map((freightRequestItemId) => ({
						freightRequestItemId,
					})),
				},
			},
			include: {
				freightSupplier: {
					include: { supplier: { select: { id: true, name: true } } },
				},
				items: {
					include: {
						freightRequestItem: {
							select: {
								id: true,
								description: true,
								quantity: true,
								uom: true,
							},
						},
					},
				},
			},
		});

		await this.syncFreightRequestStatus(freightRequestId);

		this.auditService.emitPoCreated({
			freightRequestId,
			actorId,
			poNumber: po.poNumber,
			supplierName: po.freightSupplier?.supplier?.name ?? 'Unknown',
		});

		return po;
	}

	async getFreightPoById(id: string) {
		const po = await this.prisma.freightPurchaseOrder.findUnique({
			where: { id },
			include: {
				freightSupplier: {
					include: {
						supplier: {
							select: { id: true, name: true, email: true },
						},
					},
				},
				freightRequest: {
					select: {
						id: true,
						requestNumber: true,
						modeOfTransport: true,
						pol: true,
						pod: true,
						originCity: true,
						destinationCity: true,
						purchaseOrder: {
							select: {
								id: true,
								poNumber: true,
								letterheadOrganisation: {
									select: {
										id: true,
										name: true,
										headerUrl: true,
									},
								},
								footerOrganisation: {
									select: {
										id: true,
										name: true,
										footerUrl: true,
									},
								},
								stampOrganisation: {
									select: {
										id: true,
										name: true,
										stampUrl: true,
									},
								},
							},
						},
						requisition: {
							select: {
								id: true,
								requisitionNumber: true,
							},
						},
					},
				},
				items: {
					include: {
						freightRequestItem: {
							include: {
								poLineItem: {
									select: { hsCode: true },
								},
							},
						},
					},
				},
				requiredDocuments: {
					include: {
						documentType: {
							select: { id: true, name: true },
						},
					},
					orderBy: { createdAt: 'asc' },
				},
			},
		});

		if (!po) {
			throw new NotFoundException('Freight purchase order not found');
		}

		return po;
	}

	private async generatePoNumber(): Promise<string> {
		const year = new Date().getFullYear().toString().slice(-2);
		const prefix = `FPO-${year}-`;

		const lastPo = await this.prisma.freightPurchaseOrder.findFirst({
			where: { poNumber: { startsWith: prefix } },
			orderBy: { poNumber: 'desc' },
			select: { poNumber: true },
		});

		let seq = 1;
		if (lastPo) {
			const lastSeq = Number.parseInt(lastPo.poNumber.split('-')[2], 10);
			if (!Number.isNaN(lastSeq)) {
				seq = lastSeq + 1;
			}
		}

		return `${prefix}${String(seq).padStart(4, '0')}`;
	}

	async saveFreightPo(id: string, dto: SaveFreightPoDto, actorId: string) {
		const po = await this.prisma.freightPurchaseOrder.findUnique({
			where: { id },
			select: {
				id: true,
				status: true,
				freightRequestId: true,
				poNumber: true,
				etdDate: true,
				etaDate: true,
				subject: true,
				documentRef: true,
				paymentTerms: true,
				termsAndConditions: true,
			},
		});

		if (!po) {
			throw new NotFoundException('Freight purchase order not found');
		}

		if (
			po.status !== FreightPurchaseOrderStatus.DRAFT &&
			po.status !== FreightPurchaseOrderStatus.RETURNED_BY_PH
		) {
			throw new BadRequestException(
				'PO can only be edited in Draft or Returned status'
			);
		}

		await this.prisma.$transaction(async (tx) => {
			await tx.freightPurchaseOrder.update({
				where: { id },
				data: {
					etdDate: dto.etdDate ? new Date(dto.etdDate) : undefined,
					etaDate: dto.etaDate ? new Date(dto.etaDate) : undefined,
					subject: dto.subject,
					documentRef: dto.documentRef,
					paymentTerms: dto.paymentTerms,
					termsAndConditions: dto.termsAndConditions,
				},
			});

			if (dto.documentTypeIds !== undefined) {
				await tx.freightPurchaseOrderDocumentType.deleteMany({
					where: { freightPurchaseOrderId: id },
				});

				if (dto.documentTypeIds.length > 0) {
					await tx.freightPurchaseOrderDocumentType.createMany({
						data: dto.documentTypeIds.map((documentTypeId) => ({
							freightPurchaseOrderId: id,
							documentTypeId,
						})),
						skipDuplicates: true,
					});
				}
			}
		});

		this.auditService.emitPoUpdated({
			freightRequestId: po.freightRequestId,
			actorId,
			poNumber: po.poNumber,
			before: {
				etdDate: po.etdDate,
				etaDate: po.etaDate,
				subject: po.subject,
				documentRef: po.documentRef,
				paymentTerms: po.paymentTerms,
				termsAndConditions: po.termsAndConditions as string[] | null,
			},
			dto,
		});

		return { saved: true };
	}

	// ── Approval flow ──

	private static readonly TRANSITION_SELECT = {
		id: true,
		status: true,
	} as const;

	async submitForApproval(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.DRAFT]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: { status: FreightPurchaseOrderStatus.PENDING_PH },
			select: FreightPoService.TRANSITION_SELECT,
		});

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_SUBMITTED,
			poNumber: po.poNumber,
		});

		return result;
	}

	async resubmitToApprover(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.RETURNED_BY_PH]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: {
				status: FreightPurchaseOrderStatus.PENDING_PH,
				returnReason: null,
			},
			select: FreightPoService.TRANSITION_SELECT,
		});

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_RESUBMITTED,
			poNumber: po.poNumber,
		});

		return result;
	}

	async approve(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.PENDING_PH]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: {
				status: FreightPurchaseOrderStatus.APPROVED,
				approvedAt: new Date(),
			},
			select: FreightPoService.TRANSITION_SELECT,
		});

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_APPROVED,
			poNumber: po.poNumber,
		});

		return result;
	}

	async returnForRevision(id: string, reason: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.PENDING_PH]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: {
				status: FreightPurchaseOrderStatus.RETURNED_BY_PH,
				returnReason: reason,
			},
			select: FreightPoService.TRANSITION_SELECT,
		});

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_RETURNED,
			poNumber: po.poNumber,
			reason,
		});

		return result;
	}

	async sendToSupplier(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.APPROVED]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: {
				status: FreightPurchaseOrderStatus.SENT,
				sentAt: new Date(),
			},
			select: FreightPoService.TRANSITION_SELECT,
		});

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_SENT,
			poNumber: po.poNumber,
		});

		return result;
	}

	async acknowledge(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		this.assertStatus(po.status, [FreightPurchaseOrderStatus.SENT]);

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: {
				status: FreightPurchaseOrderStatus.ACKNOWLEDGED,
				acknowledgedAt: new Date(),
			},
			select: FreightPoService.TRANSITION_SELECT,
		});

		await this.syncFreightRequestStatus(po.freightRequestId);

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_ACKNOWLEDGED,
			poNumber: po.poNumber,
		});

		return result;
	}

	async cancelPo(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		if (
			po.status === FreightPurchaseOrderStatus.CANCELLED ||
			po.status === FreightPurchaseOrderStatus.ACKNOWLEDGED
		) {
			throw new BadRequestException(
				`Cannot cancel a PO with status ${po.status}`
			);
		}

		const result = await this.prisma.freightPurchaseOrder.update({
			where: { id },
			data: { status: FreightPurchaseOrderStatus.CANCELLED },
			select: FreightPoService.TRANSITION_SELECT,
		});

		await this.syncFreightRequestStatus(po.freightRequestId);

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_CANCELLED,
			poNumber: po.poNumber,
		});

		return result;
	}

	// Permanent removal, distinct from cancelPo - only ever available on an
	// already-cancelled PO, so this is a deliberate second step to clean up
	// clutter, not a way to make an active PO disappear. Cascades onto its
	// FreightPurchaseOrderItem/FreightPurchaseOrderDocumentType rows, so the
	// cargo items are freed up for a fresh PO the same way cancelling does.
	async deletePo(id: string, actorId: string) {
		const po = await this.findPoWithNumberOrThrow(id);
		if (po.status !== FreightPurchaseOrderStatus.CANCELLED) {
			throw new BadRequestException(
				'Only a cancelled PO can be permanently removed'
			);
		}

		this.auditService.emitPoTransition({
			freightRequestId: po.freightRequestId,
			actorId,
			activity: ShipmentAuditActivity.PO_DELETED,
			poNumber: po.poNumber,
		});

		await this.prisma.freightPurchaseOrder.delete({ where: { id } });

		return { removed: true };
	}

	private async findPoWithNumberOrThrow(id: string) {
		const po = await this.prisma.freightPurchaseOrder.findUnique({
			where: { id },
			select: {
				id: true,
				status: true,
				freightRequestId: true,
				poNumber: true,
			},
		});
		if (!po) {
			throw new NotFoundException('Freight purchase order not found');
		}
		return po;
	}

	private assertStatus(
		current: FreightPurchaseOrderStatus,
		allowed: FreightPurchaseOrderStatus[]
	) {
		if (!allowed.includes(current)) {
			throw new BadRequestException(`Action not allowed in status ${current}`);
		}
	}

	private async syncFreightRequestStatus(freightRequestId: string) {
		const activePosCount = await this.prisma.freightPurchaseOrder.count({
			where: {
				freightRequestId,
				status: { not: FreightPurchaseOrderStatus.CANCELLED },
			},
		});

		const acknowledgedCount = await this.prisma.freightPurchaseOrder.count({
			where: {
				freightRequestId,
				status: FreightPurchaseOrderStatus.ACKNOWLEDGED,
			},
		});

		let newStatus: FreightRequestStatus;

		if (activePosCount > 0 && acknowledgedCount === activePosCount) {
			// All active POs acknowledged → in transit
			newStatus = FreightRequestStatus.IN_TRANSIT;
		} else if (activePosCount > 0) {
			// At least 1 active PO → PO issued
			newStatus = FreightRequestStatus.PO_ISSUED;
		} else {
			// No active POs → back to RFQ sent
			newStatus = FreightRequestStatus.RFQ_SENT;
		}

		await this.prisma.freightRequest.update({
			where: { id: freightRequestId },
			data: { status: newStatus },
		});
	}
}
