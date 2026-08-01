import { Injectable } from '@nestjs/common';
import { CASH_PURCHASES_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { formatDate } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { CashPurchasesQueryDto } from '../dto/cash-purchases-query.dto';

@Injectable()
export class CashPurchasesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportCashPurchases(
		query: CashPurchasesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.CashPurchaseWhereInput = {};

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.organisationId?.length) {
			where.organisationId = { in: query.organisationId };
		}
		if (query.handlerId?.length) {
			where.handlerId = { in: query.handlerId };
		}
		if (query.search) {
			where.OR = [
				{ cpNumber: { contains: query.search, mode: 'insensitive' } },
				{
					supplier: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
			];
		}

		const items = await this.prisma.cashPurchase.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			include: {
				requisition: { select: { requisitionNumber: true } },
				organisation: { select: { name: true } },
				site: { select: { name: true } },
				category: { select: { name: true } },
				supplier: { select: { name: true } },
				handler: { select: { name: true } },
				logOnBehalfOf: { select: { name: true } },
				items: {
					include: { item: { select: { name: true } } },
				},
			},
		});

		const rows = items.map((cp) => {
			const itemsSummary = cp.items
				.map(
					(i) =>
						`${i.item?.name ?? '—'} × ${Number(i.quantity)} ${i.uom} (${Number(i.amount)})`
				)
				.join('; ');

			return [
				cp.cpNumber,
				cp.requisition?.requisitionNumber ?? '',
				cp.organisation?.name ?? '',
				cp.site?.name ?? '',
				cp.category?.name ?? '',
				cp.supplier?.name ?? '',
				cp.handler?.name ?? '',
				cp.logOnBehalfOf?.name ?? '',
				formatDate(cp.purchaseDate) ?? '',
				Number(cp.totalAmount),
				cp.receiptNumber ?? '',
				cp.notes ?? '',
				itemsSummary,
			];
		});

		const ws = XLSX.utils.aoa_to_sheet([
			[...CASH_PURCHASES_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Cash Purchases');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'cash-purchases-export.xlsx' };
	}
}
