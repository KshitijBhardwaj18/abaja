import { Injectable, NotFoundException } from '@nestjs/common';
import { SupplierStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { resolveHandlerScope } from 'src/requisition/utils/resolve-handler-scope';

@Injectable()
export class RfqReadService {
	constructor(private readonly prisma: PrismaService) {}

	async getRfqByRequisitionId(requisitionId: string, userId: string) {
		const rfq = await this.prisma.rfq.findUnique({
			where: { requisitionId },
			include: {
				lineItems: {
					include: {
						item: {
							select: {
								id: true,
								itemName: true,
								quantity: true,
								uom: true,
								needByDate: true,
								handlerId: true,
								status: true,
								category: { select: { id: true, name: true } },
								site: { select: { id: true, name: true } },
							},
						},
						addedCosts: { orderBy: { srNo: 'asc' } },
						rfqSupplierItems: {
							include: {
								rfqSupplier: {
									select: { id: true, supplierId: true },
								},
								addedCostAmounts: true,
							},
						},
					},
					orderBy: { item: { createdAt: 'asc' } },
				},
				rfqSuppliers: {
					// A supplier can be RESPONDED/INVITED with zero remaining
					// rfqSupplierItems if the only line they were sent got
					// cancelled - that shouldn't remove them from the RFQ
					// entirely (the sourcing matrix should still be able to
					// offer them fresh for a different item), it should just
					// keep them out of the "Supplier responses" table
					// (handled client-side). Only DECLINED/LOCKED are dropped
					// here.
					where: {
						selectionStatus: { notIn: ['DECLINED', 'LOCKED'] },
					},
					include: {
						supplier: {
							select: {
								id: true,
								name: true,
								email: true,
								categories: { select: { categoryId: true } },
							},
						},
						rfqSupplierItems: {
							include: {
								rfqLine: { select: { id: true } },
								addedCostAmounts: true,
							},
						},
					},
					// id tiebreaker - suppliers invited in the same batch share an
					// identical createdAt timestamp, so createdAt alone doesn't
					// guarantee a stable order between requests.
					orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
				},
				contactPerson: { select: { id: true, name: true, email: true } },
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

		if (!rfq) return null;

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			rfq.requisition,
			userId
		);

		const { requisition: _requisition, ...rest } = rfq;

		// Cancelled lines stay in the response as read-only history (item.status
		// is exposed so the frontend can disable interaction per-row) rather
		// than being dropped from the view - a cancelled item's sourcing/quote
		// progress should always stay visible, whether it's one line among
		// still-active ones or the whole requisition got cancelled.
		const visibleLineItems = scopedToHandlerId
			? rfq.lineItems.filter((l) => l.item.handlerId === scopedToHandlerId)
			: rfq.lineItems;

		// A shared RFQ can carry items from multiple categories (e.g. a
		// different handler's item on the same requisition) - a *restricted*
		// handler viewer only sees suppliers whose category actually matches
		// one of the items they can see, so an irrelevant category's
		// suppliers don't show up for items they were never meant for. A
		// full-access viewer (PH, default handler) sees every supplier
		// actually on the RFQ, full stop - including ones added manually via
		// "+ Add Supplier" whose category doesn't match any line item, which
		// the category filter used to incorrectly hide for everyone.
		const visibleCategoryIds = new Set(
			visibleLineItems
				.map((l) => l.item.category?.id)
				.filter((id): id is string => Boolean(id))
		);
		const visibleSuppliers = (
			!scopedToHandlerId || visibleCategoryIds.size === 0
				? rfq.rfqSuppliers
				: rfq.rfqSuppliers.filter((s) =>
						s.supplier.categories.some((c) =>
							visibleCategoryIds.has(c.categoryId)
						)
					)
		).map((s) => {
			const { categories: _categories, ...supplier } = s.supplier;
			return { ...s, supplier };
		});

		return {
			...rest,
			lineItems: visibleLineItems,
			rfqSuppliers: visibleSuppliers,
		};
	}

	async getRfqById(id: string, userId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id },
			include: {
				lineItems: {
					include: {
						item: {
							select: {
								id: true,
								itemName: true,
								quantity: true,
								uom: true,
								needByDate: true,
								handlerId: true,
								category: { select: { id: true, name: true } },
								site: { select: { id: true, name: true } },
							},
						},
						addedCosts: { orderBy: { srNo: 'asc' } },
						rfqSupplierItems: {
							include: {
								rfqSupplier: {
									select: { id: true, supplierId: true },
								},
								addedCostAmounts: true,
							},
						},
					},
					orderBy: { item: { createdAt: 'asc' } },
				},
				rfqSuppliers: {
					include: {
						supplier: { select: { id: true, name: true, email: true } },
						rfqSupplierItems: {
							include: {
								rfqLine: { select: { id: true } },
								addedCostAmounts: true,
							},
						},
					},
					// id tiebreaker - suppliers invited in the same batch share an
					// identical createdAt timestamp, so createdAt alone doesn't
					// guarantee a stable order between requests.
					orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
				},
				contactPerson: { select: { id: true, name: true, email: true } },
				requisition: {
					select: {
						purchaseHeadId: true,
						requestedById: true,
						factoryManagerId: true,
						procurementHandlerId: true,
					},
				},
			},
		});

		if (!rfq) {
			throw new NotFoundException(`RFQ not found`);
		}

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			rfq.requisition,
			userId
		);

		const { requisition: _requisition, ...rest } = rfq;

		if (!scopedToHandlerId) return rest;

		return {
			...rest,
			lineItems: rfq.lineItems.filter(
				(l) => l.item.handlerId === scopedToHandlerId
			),
		};
	}

	/**
	 * Fetch suppliers eligible for this RFQ based on the categories of its line items.
	 * Returns all active suppliers that serve at least one of those categories.
	 */
	async getSuppliersForRfq(rfqId: string, userId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id: rfqId },
			include: {
				lineItems: {
					include: {
						item: {
							select: {
								handlerId: true,
								category: { select: { id: true } },
							},
						},
					},
				},
				requisition: {
					select: {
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

		const visibleLineItems = scopedToHandlerId
			? rfq.lineItems.filter((l) => l.item.handlerId === scopedToHandlerId)
			: rfq.lineItems;

		const categoryIds = [
			...new Set(
				visibleLineItems
					.map((l) => l.item.category?.id)
					.filter((id): id is string => Boolean(id))
			),
		];

		// No category info on any line item - match createRfq's own
		// auto-populate behavior and show nobody, rather than silently
		// falling through to "every active supplier in the system".
		if (categoryIds.length === 0) return [];

		return this.prisma.supplier.findMany({
			where: {
				status: SupplierStatus.ACTIVE,
				categories: {
					some: { categoryId: { in: categoryIds } },
				},
			},
			select: {
				id: true,
				name: true,
				email: true,
				code: true,
				categories: {
					include: { category: { select: { id: true, name: true } } },
				},
			},
			orderBy: { name: 'asc' },
		});
	}
}
