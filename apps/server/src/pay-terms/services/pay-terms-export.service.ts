import { Injectable } from '@nestjs/common';
import { PAY_TERMS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { formatDate } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { PayTermsQueryDto } from '../dto/pay-terms-query.dto';

@Injectable()
export class PayTermsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportPayTerms(
		query: PayTermsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.PayTermWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{
					description: {
						contains: query.search,
						mode: 'insensitive',
					},
				},
			];
		}

		const items = await this.prisma.payTerm.findMany({
			where,
			orderBy: { code: 'asc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.description,
			formatDate(item.effectiveFrom) ?? '',
			formatDate(item.effectiveTo) ?? '',
			item.isActive ? 'Active' : 'Inactive',
		]);

		const ws = XLSX.utils.aoa_to_sheet([
			[...PAY_TERMS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Payment Terms');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'pay-terms-export.xlsx' };
	}
}
