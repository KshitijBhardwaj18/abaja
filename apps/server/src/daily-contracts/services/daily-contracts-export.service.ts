import { Injectable } from '@nestjs/common';
import { DAILY_CONTRACTS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { formatDate } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { DailyContractsQueryDto } from '../dto/daily-contracts-query.dto';

@Injectable()
export class DailyContractsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportDailyContracts(
		query: DailyContractsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.DailyContractWhereInput = {};

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.supplierId?.length) {
			where.supplierId = { in: query.supplierId };
		}
		if (query.search) {
			where.OR = [
				{ dcNumber: { contains: query.search, mode: 'insensitive' } },
				{
					supplier: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
				{
					organisation: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
			];
		}
		if (query.dateFrom || query.dateTo) {
			where.issueDate = {
				...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
				...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
			};
		}

		const items = await this.prisma.dailyContract.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			include: {
				organisation: { select: { name: true } },
				category: { select: { name: true } },
				supplier: { select: { name: true } },
			},
		});

		const rows = items.map((dc) => [
			dc.dcNumber,
			dc.organisation?.name ?? '',
			dc.category?.name ?? '',
			dc.supplier?.name ?? '',
			Number(dc.contractAmount),
			dc.poNumber ?? '',
			dc.isoReference ?? '',
			formatDate(dc.issueDate) ?? '',
			dc.duration,
			formatDate(dc.expiryDate) ?? '',
			dc.deliveryTerms ?? '',
			dc.paymentTerms ?? '',
			dc.deliverTo ?? '',
			dc.supplierContact ?? '',
			dc.notesSpecialTerms ?? '',
		]);

		const ws = XLSX.utils.aoa_to_sheet([
			[...DAILY_CONTRACTS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Daily Contracts');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'daily-contracts-export.xlsx' };
	}
}
