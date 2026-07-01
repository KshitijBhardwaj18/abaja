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
			include: { rfq: { select: { requisitionId: true } } },
		});
		if (!lineItem) {
			throw new NotFoundException('Line item not found on this RFQ');
		}
		return lineItem;
	}

	private async verifyHandler(requisitionId: string, userId: string) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { procurementHandler1Id: true, procurementHandler2Id: true },
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}
		const h1 = requisition.procurementHandler1Id;
		const h2 = requisition.procurementHandler2Id;
		if (!h1 && !h2) return;
		if (h1 !== userId && h2 !== userId) {
			this.logger.warn(
				`Unauthorized award action attempt: userId=${userId} on requisitionId=${requisitionId}`
			);
			throw new ForbiddenException(
				'Only the assigned procurement handler can modify awards'
			);
		}
	}

	private async verifyPurchaseHead(requisitionId: string, userId: string) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { purchaseHeadId: true },
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}
		// If no PH assigned yet, fall back to permission guard
		if (!requisition.purchaseHeadId) return;
		if (requisition.purchaseHeadId !== userId) {
			this.logger.warn(
				`Unauthorized PH action attempt: userId=${userId} on requisitionId=${requisitionId}`
			);
			throw new ForbiddenException(
				'Only the assigned Purchase Head can approve or reject awards'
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
		await this.verifyHandler(lineItem.rfq.requisitionId, userId);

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
		await this.verifyPurchaseHead(lineItem.rfq.requisitionId, userId);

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
		await this.verifyPurchaseHead(lineItem.rfq.requisitionId, userId);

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
