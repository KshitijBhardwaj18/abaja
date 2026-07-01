import { Injectable } from '@nestjs/common';
import { AIRLINE_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { AirlinesQueryDto } from '../dto/airlines-query.dto';

@Injectable()
export class AirlinesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportAirlines(
		query: AirlinesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.AirlineWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ country: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.airline.findMany({
			where,
			orderBy: { code: 'asc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.name,
			item.country ?? '',
			item.isActive ? 'Active' : 'Inactive',
		]);

		const ws = XLSX.utils.aoa_to_sheet([[...AIRLINE_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Airlines');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'airlines-export.xlsx' };
	}
}
