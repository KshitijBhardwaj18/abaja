import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import { AuditLogCategory } from '@repo/db';
import { QuoteComparisonAuditActivity } from '@repo/enums';
import type { AuditFieldChange } from '@repo/types';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { formatSupplierAddress } from 'src/po/utils/format-supplier-address';
import { PrismaService } from 'src/prisma/prisma.service';
import type { AwardLineItemDto } from '../dto/award-line-item.dto';

@Injectable()
export class QuoteComparisonWriteService {
	private readonly logger = new Logger(QuoteComparisonWriteService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	private emitAudit(params: {
		requestId: string;
		actorId: string;
		activity: QuoteComparisonAuditActivity;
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

	private async getLineItemOrThrow(rfqId: string, lineItemId: string) {
		const lineItem = await this.prisma.rfqLineItem.findFirst({
			where: { id: lineItemId, rfqId },
			include: {
				rfq: { select: { requisitionId: true, rfqNumber: true } },
				item: {
					select: {
						handlerId: true,
						itemName: true,
						quantity: true,
						uom: true,
					},
				},
			},
		});
		if (!lineItem) {
			throw new NotFoundException('Line item not found on this RFQ');
		}
		return lineItem;
	}

	/**
	 * A line item is accessible to: the Purchase Head, the requisition's
	 * default procurement handler, or the handler assigned to this specific
	 * item (per-item assignment takes priority over the default handler).
	 */
	private async verifyHandler(
		requisitionId: string,
		lineHandlerId: string | null,
		userId: string
	) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { procurementHandlerId: true, purchaseHeadId: true },
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}
		const defaultHandler = requisition.procurementHandlerId;
		const ph = requisition.purchaseHeadId;
		if (!lineHandlerId && !defaultHandler && !ph) return;
		const allowed =
			userId === ph ||
			userId === defaultHandler ||
			(!!lineHandlerId && userId === lineHandlerId);
		if (!allowed) {
			this.logger.warn(
				`Unauthorized award action attempt: userId=${userId} on requisitionId=${requisitionId}`
			);
			throw new ForbiddenException(
				'Only the assigned procurement handler or Purchase Head can modify awards'
			);
		}
	}

	/**
	 * Once a PO has actually gone out to a supplier for this line, the quote/
	 * award that produced it is locked - switching or re-confirming the award
	 * at this point would leave an already-sent PO pointing at stale pricing.
	 * A cancelled PO doesn't count; that line is back up for grabs.
	 */
	private async verifyLineNotPoLocked(lineItemId: string) {
		const sentPoline = await this.prisma.pOLineItem.findFirst({
			where: {
				rfqLineId: lineItemId,
				purchaseOrder: { status: { in: ['SENT', 'ACKNOWLEDGED'] } },
			},
			select: { id: true },
		});
		if (sentPoline) {
			throw new BadRequestException(
				'A purchase order has already been sent for this item - the award can no longer be changed'
			);
		}
	}

	async awardLineItem(
		rfqId: string,
		lineItemId: string,
		dto: AwardLineItemDto,
		userId: string
	) {
		const lineItem = await this.getLineItemOrThrow(rfqId, lineItemId);
		await this.verifyHandler(
			lineItem.rfq.requisitionId,
			lineItem.item.handlerId,
			userId
		);
		await this.verifyLineNotPoLocked(lineItemId);

		let supplierName: string | undefined;
		let masterSupplierId: string | undefined;
		let awardedSupplierAddress: string | null = null;
		let awardedCurrency: string | null = null;

		if (dto.rfqSupplierId !== null) {
			const supplier = await this.prisma.rfqSupplier.findFirst({
				where: { id: dto.rfqSupplierId, rfqId },
				include: { supplier: { include: { addresses: true } } },
			});
			if (!supplier)
				throw new NotFoundException('Supplier not found on this RFQ');
			supplierName = supplier.supplier.name;
			masterSupplierId = supplier.supplier.id;
			awardedSupplierAddress = formatSupplierAddress(
				supplier.supplier.addresses[0] ?? null
			);
			awardedCurrency = supplier.currency;

			const supplierItem = await this.prisma.rfqSupplierItem.findFirst({
				where: { rfqSupplierId: dto.rfqSupplierId, rfqLineId: lineItemId },
			});
			if (!supplierItem) {
				throw new BadRequestException(
					'Supplier has not submitted a quote for this line item'
				);
			}
		}

		// Confirming a supplier awards the line item immediately - there is no
		// separate Purchase Head approval step anymore, so this goes straight
		// to APPROVED (or back to NONE when unconfirmed).
		const updated = await this.prisma.$transaction(async (tx) => {
			const fresh = await tx.rfqLineItem.findFirst({
				where: { id: lineItemId, rfqId },
			});
			if (!fresh) {
				throw new NotFoundException('Line item not found on this RFQ');
			}

			return tx.rfqLineItem.update({
				where: { id: lineItemId },
				data: {
					rewardedSupplierId: dto.rfqSupplierId,
					awardedStatus: dto.rfqSupplierId !== null ? 'APPROVED' : 'NONE',
					rejectionReason: null,
				},
			});
		});

		// If a PO was already raised for this line item under a *different*
		// supplier and the award is switched afterward, the PO's supplier
		// fields would otherwise go stale (still printing the old supplier).
		// Keep them in sync with whoever is currently awarded - line items /
		// pricing on the PO are left untouched, only the supplier identity
		// block (name, address, currency) is re-synced.
		if (dto.rfqSupplierId !== null && masterSupplierId) {
			const poLine = await this.prisma.pOLineItem.findFirst({
				where: { rfqLineId: lineItemId },
				select: {
					purchaseOrder: {
						select: { id: true, status: true, masterSupplierId: true },
					},
				},
			});
			const po = poLine?.purchaseOrder;
			if (
				po &&
				po.status !== 'CANCELLED' &&
				po.masterSupplierId !== masterSupplierId
			) {
				await this.prisma.purchaseOrder.update({
					where: { id: po.id },
					data: {
						masterSupplierId,
						toSupplier: supplierName,
						toSupplierAddress: awardedSupplierAddress,
						currency: awardedCurrency,
					},
				});
			}
		}

		const itemDescription = `${lineItem.item.itemName} — ${lineItem.item.quantity} ${lineItem.item.uom}`;

		// Never record the awarded supplier's name in the audit trail.
		if (dto.rfqSupplierId !== null) {
			this.emitAudit({
				requestId: lineItem.rfq.requisitionId,
				actorId: userId,
				activity: QuoteComparisonAuditActivity.LINE_ITEM_AWARDED,
				description: `${itemDescription} awarded`,
			});
		} else {
			this.emitAudit({
				requestId: lineItem.rfq.requisitionId,
				actorId: userId,
				activity: QuoteComparisonAuditActivity.LINE_ITEM_UNAWARDED,
				changes: [{ field: 'rewardedSupplier', from: null, to: null }],
				description: `${itemDescription} unawarded`,
			});
		}

		return updated;
	}
}
