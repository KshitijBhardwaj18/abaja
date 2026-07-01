import { Injectable } from '@nestjs/common';
import { CATEGORIES_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { CategoriesQueryDto } from '../dto/categories-query.dto';

@Injectable()
export class CategoriesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportCategories(
		query: CategoriesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.CategoryWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.category.findMany({
			where,
			orderBy: { code: 'asc' },
		});

		const rows = items.map((item) => [item.code, item.name]);

		if (
			rows.length > 0 &&
			rows[0].length !== CATEGORIES_EXPORT_HEADERS.length
		) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${CATEGORIES_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([
			[...CATEGORIES_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Categories');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'categories-export.xlsx' };
	}
}
