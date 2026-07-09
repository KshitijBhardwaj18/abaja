import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import type { AwardLineItemDto } from '../dto/award-line-item.dto';
import type { RejectAwardDto } from '../dto/reject-award.dto';

@Injectable()
export class QuoteComparisonWriteService {
	private readonly logger = new Logger(QuoteComparisonWriteService.name);

	constructor(private readonly prisma: PrismaService) {}

	private async getLineItemOrThrow(rfqId: string, lineItemId: string) {
		const lineItem = await this.prisma.rfqLineItem.findFirst({
			where: { id: lineItemId, rfqId },
			include: {
				rfq: { select: { requisitionId: true } },
				item: { select: { handlerId: true } },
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

	private async verifyPurchaseHead(
		requisitionId: string,
		lineHandlerId: string | null,
		userId: string
	) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { purchaseHeadId: true, procurementHandlerId: true },
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}
		const ph = requisition.purchaseHeadId;
		const defaultHandler = requisition.procurementHandlerId;
		// If no PH or handler assigned yet, fall back to permission guard
		if (!ph && !defaultHandler && !lineHandlerId) return;
		const allowed =
			userId === ph ||
			userId === defaultHandler ||
			(!!lineHandlerId && userId === lineHandlerId);
		if (!allowed) {
			this.logger.warn(
				`Unauthorized PH action attempt: userId=${userId} on requisitionId=${requisitionId}`
			);
			throw new ForbiddenException(
				'Only the assigned Purchase Head or procurement handler can approve or reject awards'
			);
		}
	}

	async awardLineItem(
		rfqId: string,
		lineItemId: string,
		dto: AwardLineItemDto,
		userId: string
	) {
		// Pre-verify handler before entering the transaction (avoids holding the lock during auth DB call).
		const lineItem = await this.getLineItemOrThrow(rfqId, lineItemId);
		await this.verifyHandler(
			lineItem.rfq.requisitionId,
			lineItem.item.handlerId,
			userId
		);

		if (dto.rfqSupplierId !== null) {
			const supplier = await this.prisma.rfqSupplier.findFirst({
				where: { id: dto.rfqSupplierId, rfqId },
			});
			if (!supplier)
				throw new NotFoundException('Supplier not found on this RFQ');

			const supplierItem = await this.prisma.rfqSupplierItem.findFirst({
				where: { rfqSupplierId: dto.rfqSupplierId, rfqLineId: lineItemId },
			});
			if (!supplierItem) {
				throw new BadRequestException(
					'Supplier has not submitted a quote for this line item'
				);
			}
		} else {
			if (lineItem.awardedStatus === 'APPROVED') {
				throw new BadRequestException('An approved award cannot be removed');
			}
		}

		// Transaction: re-read + check + write atomically so a concurrent approveAward
		// cannot slip in between the status check and the update (TOCTOU fix).
		return this.prisma.$transaction(async (tx) => {
			const fresh = await tx.rfqLineItem.findFirst({
				where: { id: lineItemId, rfqId },
			});
			if (!fresh)
				throw new NotFoundException('Line item not found on this RFQ');
			if (fresh.awardedStatus === 'APPROVED') {
				throw new BadRequestException(
					'This award has already been approved and cannot be changed'
				);
			}
			return tx.rfqLineItem.update({
				where: { id: lineItemId },
				data: {
					rewardedSupplierId: dto.rfqSupplierId,
					awardedStatus: dto.rfqSupplierId !== null ? 'PENDING' : 'NONE',
					rejectionReason: null,
				},
			});
		});
	}

	async approveAward(rfqId: string, lineItemId: string, userId: string) {
		const lineItem = await this.getLineItemOrThrow(rfqId, lineItemId);
		await this.verifyPurchaseHead(
			lineItem.rfq.requisitionId,
			lineItem.item.handlerId,
			userId
		);

		return this.prisma.$transaction(async (tx) => {
			const fresh = await tx.rfqLineItem.findFirst({
				where: { id: lineItemId, rfqId },
			});
			if (!fresh)
				throw new NotFoundException('Line item not found on this RFQ');
			if (!fresh.rewardedSupplierId || fresh.awardedStatus !== 'PENDING') {
				throw new BadRequestException('Only a PENDING award can be approved');
			}
			return tx.rfqLineItem.update({
				where: { id: lineItemId },
				data: { awardedStatus: 'APPROVED' },
			});
		});
	}

	async rejectAward(
		rfqId: string,
		lineItemId: string,
		dto: RejectAwardDto,
		userId: string
	) {
		const lineItem = await this.getLineItemOrThrow(rfqId, lineItemId);
		await this.verifyPurchaseHead(
			lineItem.rfq.requisitionId,
			lineItem.item.handlerId,
			userId
		);

		return this.prisma.$transaction(async (tx) => {
			const fresh = await tx.rfqLineItem.findFirst({
				where: { id: lineItemId, rfqId },
			});
			if (!fresh)
				throw new NotFoundException('Line item not found on this RFQ');
			if (!fresh.rewardedSupplierId || fresh.awardedStatus !== 'PENDING') {
				throw new BadRequestException('Only a PENDING award can be rejected');
			}
			return tx.rfqLineItem.update({
				where: { id: lineItemId },
				data: {
					rewardedSupplierId: null,
					awardedStatus: 'NONE',
					rejectionReason: dto.reason,
				},
			});
		});
	}
}
