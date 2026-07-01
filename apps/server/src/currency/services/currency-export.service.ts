import { Injectable } from '@nestjs/common';
import { CURRENCY_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { CurrencyQueryDto } from '../dto/currency-query.dto';

@Injectable()
export class CurrencyExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportCurrencies(
		query: CurrencyQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.CurrencyWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ isoCode: { contains: query.search, mode: 'insensitive' } },
				{ currencyName: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.currency.findMany({
			where,
			orderBy: { isoCode: 'asc' },
		});

		const rows = items.map((item) => [
			item.isoCode,
			item.currencyName,
			item.countryOrRegion ?? '',
			item.symbol ?? '',
			item.numericIsoCode ?? '',
			item.rateToOmanRial?.toString() ?? '',
		]);

		if (rows.length > 0 && rows[0].length !== CURRENCY_EXPORT_HEADERS.length) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${CURRENCY_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([[...CURRENCY_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Currencies');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'currencies-export.xlsx' };
	}
}
