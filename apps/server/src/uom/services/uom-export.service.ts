import { Injectable } from '@nestjs/common';
import { UOM_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { UomQueryDto } from '../dto/uom-query.dto';

@Injectable()
export class UomExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportUoms(
		query: UomQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.UomWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ uom: { contains: query.search, mode: 'insensitive' } },
				{ uomDesc: { contains: query.search, mode: 'insensitive' } },
				{ uomClassDesc: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.uom.findMany({
			where,
			orderBy: { uom: 'asc' },
		});

		const rows = items.map((item) => [
			item.uom,
			item.uomDesc,
			item.uomClass ?? '',
			item.uomClassDesc ?? '',
		]);

		if (rows.length > 0 && rows[0].length !== UOM_EXPORT_HEADERS.length) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${UOM_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([[...UOM_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'UOMs');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'uoms-export.xlsx' };
	}
}
