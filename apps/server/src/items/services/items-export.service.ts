import { Injectable } from '@nestjs/common';
import { ITEMS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { ItemsQueryDto } from '../dto/items-query.dto';

@Injectable()
export class ItemsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportItems(
		query: ItemsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.ItemWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.type) {
			where.type = query.type;
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.categoryId) {
			where.categoryId = query.categoryId;
		}
		if (query.status) {
			where.status = query.status;
		}

		const items = await this.prisma.item.findMany({
			where,
			include: {
				category: true,
				itemSites: { include: { site: true } },
			},
			orderBy: { code: 'asc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.name,
			item.description || '',
			item.uom,
			item.category.name,
			item.hsCode || '',
			item.status,
			item.itemSites.map((s) => s.site.name).join(', '),
		]);

		if (rows.length > 0 && rows[0].length !== ITEMS_EXPORT_HEADERS.length) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${ITEMS_EXPORT_HEADERS.length})`
			);
		}

		const sheetName =
			query.type === 'SERVICE'
				? 'Services'
				: query.type === 'ITEM'
					? 'Items'
					: 'Items & Services';
		const filename =
			query.type === 'SERVICE'
				? 'services-export.xlsx'
				: query.type === 'ITEM'
					? 'items-export.xlsx'
					: 'items-services-export.xlsx';

		const ws = XLSX.utils.aoa_to_sheet([[...ITEMS_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, sheetName);

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename };
	}
}
