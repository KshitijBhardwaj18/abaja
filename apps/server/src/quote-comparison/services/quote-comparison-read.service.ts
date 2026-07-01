import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class QuoteComparisonReadService {
	constructor(private readonly prisma: PrismaService) {}

	async getComparisonByRfqId(rfqId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id: rfqId },
			include: {
				rfqSuppliers: {
					where: { selectionStatus: 'RESPONDED' },
					include: {
						supplier: { select: { id: true, name: true } },
					},
					orderBy: { createdAt: 'asc' },
				},
				lineItems: {
					include: {
						item: {
							select: {
								id: true,
								itemName: true,
								quantity: true,
								uom: true,
							},
						},
						rfqSupplierItems: {
							select: {
								rfqSupplierId: true,
								rfqLineId: true,
								unitPrice: true,
								taxPct: true,
								leadTimeDays: true,
								paymentTerms: true,
							},
						},
					},
					orderBy: { item: { createdAt: 'asc' } },
				},
			},
		});

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		const respondedSupplierIds = new Set(rfq.rfqSuppliers.map((s) => s.id));

		return {
			rfqId: rfq.id,
			rfqNumber: rfq.rfqNumber,
			rfqDueDate: rfq.rfqDueDate?.toISOString() ?? null,
			suppliers: rfq.rfqSuppliers.map((s) => ({
				id: s.id,
				supplierName: s.supplier.name,
				currency: s.currency,
				leadTimeDays: s.leadTimeDays,
				quotedTotal: s.quotedTotal ? Number(s.quotedTotal) : null,
				discountPct: s.discountPct ? Number(s.discountPct) : null,
				qualifications: s.qualifications,
				remarks: s.remarks,
			})),
			lineItems: rfq.lineItems.map((line) => ({
				id: line.id,
				itemName: line.item.itemName,
				quantity: Number(line.item.quantity),
				uom: line.item.uom,
				rewardedSupplierId: line.rewardedSupplierId,
				awardedStatus: line.awardedStatus,
				rejectionReason: line.rejectionReason,
				// Filter to only RESPONDED suppliers — items are already per-line from Prisma
				supplierItems: line.rfqSupplierItems
					.filter((si) => respondedSupplierIds.has(si.rfqSupplierId))
					.map((si) => ({
						rfqSupplierId: si.rfqSupplierId,
						rfqLineId: si.rfqLineId,
						unitPrice: si.unitPrice ? Number(si.unitPrice) : null,
						taxPct: si.taxPct ? Number(si.taxPct) : null,
						leadTimeDays: si.leadTimeDays,
						paymentTerms: si.paymentTerms,
					})),
			})),
		};
	}
}
