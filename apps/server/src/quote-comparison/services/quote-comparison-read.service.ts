import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { resolveHandlerScope } from 'src/requisition/utils/resolve-handler-scope';

@Injectable()
export class QuoteComparisonReadService {
	constructor(private readonly prisma: PrismaService) {}

	async getComparisonByRfqId(rfqId: string, userId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id: rfqId },
			include: {
				rfqSuppliers: {
					// Show a supplier as soon as they've been sent the RFQ,
					// even before any real price is entered - Comparison now
					// unlocks at send time, not on first logged quote. Lines
					// without a real price yet just render as "-" until
					// someone edits the quote in place. QUOTE_DRAFTED covers
					// AI-extracted quotes that have numbers but are not yet
					// human-confirmed (save promotes them to RESPONDED).
					where: {
						selectionStatus: {
							in: ['INVITED', 'QUOTE_DRAFTED', 'RESPONDED'],
						},
					},
					include: {
						supplier: { select: { id: true, name: true } },
					},
					// id tiebreaker - suppliers invited in the same batch share an
					// identical createdAt timestamp, so createdAt alone doesn't
					// guarantee a stable order between requests and cards would
					// visibly swap places on every refetch.
					orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
				},
				lineItems: {
					include: {
						item: {
							select: {
								id: true,
								itemName: true,
								quantity: true,
								uom: true,
								handlerId: true,
								status: true,
							},
						},
						// Cost row names (Freight, Packing, etc.) are shared across
						// every supplier comparing on this line - one list per item,
						// not per supplier.
						addedCosts: {
							select: { id: true, srNo: true, label: true },
							orderBy: { srNo: 'asc' },
						},
						rfqSupplierItems: {
							select: {
								rfqSupplierId: true,
								rfqLineId: true,
								unitPrice: true,
								taxPct: true,
								leadTimeDays: true,
								paymentTerms: true,
								addedCostAmounts: {
									select: { addedCostId: true, amount: true },
								},
							},
						},
						// A line whose PO has already gone out to the supplier is
						// locked - the quote/award that produced that PO shouldn't
						// change under it anymore.
						polines: {
							where: {
								purchaseOrder: { status: { in: ['SENT', 'ACKNOWLEDGED'] } },
							},
							select: { id: true },
							take: 1,
						},
					},
					orderBy: { item: { createdAt: 'asc' } },
				},
				requisition: {
					select: {
						status: true,
						purchaseHeadId: true,
						requestedById: true,
						factoryManagerId: true,
						procurementHandlerId: true,
					},
				},
			},
		});

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			rfq.requisition,
			userId
		);

		// Cancelled lines stay in the comparison as read-only history (isCancelled
		// exposed below so the frontend disables that specific card/row) rather
		// than being dropped from the view.
		const lineItems = scopedToHandlerId
			? rfq.lineItems.filter((l) => l.item.handlerId === scopedToHandlerId)
			: rfq.lineItems;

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
				rateToOmanRial: s.rateToOmanRial ? Number(s.rateToOmanRial) : null,
				qualifications: s.qualifications,
				remarks: s.remarks,
			})),
			lineItems: lineItems.map((line) => ({
				id: line.id,
				itemName: line.item.itemName,
				quantity: Number(line.item.quantity),
				uom: line.item.uom,
				isCancelled: line.item.status === 'CANCELLED',
				isPoLocked: line.polines.length > 0,
				rewardedSupplierId: line.rewardedSupplierId,
				awardedStatus: line.awardedStatus,
				rejectionReason: line.rejectionReason,
				addedCosts: line.addedCosts.map((c) => ({
					id: c.id,
					srNo: c.srNo,
					label: c.label,
				})),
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
						addedCostAmounts: si.addedCostAmounts.map((a) => ({
							addedCostId: a.addedCostId,
							amount: Number(a.amount),
						})),
					})),
			})),
		};
	}
}
