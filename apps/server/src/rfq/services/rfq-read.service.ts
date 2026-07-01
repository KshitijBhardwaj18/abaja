import { Injectable, NotFoundException } from '@nestjs/common';
import { SupplierStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RfqReadService {
	constructor(private readonly prisma: PrismaService) {}

	async getRfqByRequisitionId(requisitionId: string) {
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
								category: { select: { id: true, name: true } },
								site: { select: { id: true, name: true } },
							},
						},
						rfqSupplierItems: {
							include: {
								rfqSupplier: {
									select: { id: true, supplierId: true },
								},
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
							},
						},
					},
					orderBy: { createdAt: 'asc' },
				},
				contactPerson: { select: { id: true, name: true, email: true } },
			},
		});

		return rfq ?? null;
	}

	async getRfqById(id: string) {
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
								category: { select: { id: true, name: true } },
								site: { select: { id: true, name: true } },
							},
						},
						rfqSupplierItems: {
							include: {
								rfqSupplier: {
									select: { id: true, supplierId: true },
								},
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
							},
						},
					},
					orderBy: { createdAt: 'asc' },
				},
				contactPerson: { select: { id: true, name: true, email: true } },
			},
		});

		if (!rfq) {
			throw new NotFoundException(`RFQ not found`);
		}

		return rfq;
	}

	/**
	 * Fetch suppliers eligible for this RFQ based on the categories of its line items.
	 * Returns all active suppliers that serve at least one of those categories.
	 */
	async getSuppliersForRfq(rfqId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id: rfqId },
			include: {
				lineItems: {
					include: {
						item: {
							select: {
								category: { select: { id: true } },
							},
						},
					},
				},
			},
		});

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		const categoryIds = [
			...new Set(
				rfq.lineItems
					.map((l) => l.item.category?.id)
					.filter((id): id is string => Boolean(id))
			),
		];

		return this.prisma.supplier.findMany({
			where: {
				status: SupplierStatus.ACTIVE,
				...(categoryIds.length > 0 && {
					categories: {
						some: { categoryId: { in: categoryIds } },
					},
				}),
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
