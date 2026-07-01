import { Injectable } from '@nestjs/common';
import { PORTS_AND_AIRPORTS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { PortsAndAirportsQueryDto } from '../dto/ports-and-airports-query.dto';

@Injectable()
export class PortsAndAirportsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportPortsAndAirports(
		query: PortsAndAirportsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.PortAndAirportWhereInput = {};

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.type) {
			where.type = query.type;
		}
		if (query.country) {
			const countries = query.country
				.split(',')
				.map((c) => c.trim())
				.filter(Boolean);
			if (countries.length > 0) {
				where.country = { in: countries, mode: 'insensitive' };
			}
		}
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ city: { contains: query.search, mode: 'insensitive' } },
				{ country: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.portAndAirport.findMany({
			where,
			orderBy: { code: 'asc' },
		});

		const rows: (string | null)[][] = items.map((item) => [
			item.code,
			item.type === 'PORT' ? 'Sea port' : 'Airport',
			item.name,
			item.city,
			item.country,
		]);

		if (
			rows.length > 0 &&
			rows[0].length !== PORTS_AND_AIRPORTS_EXPORT_HEADERS.length
		) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${PORTS_AND_AIRPORTS_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([
			[...PORTS_AND_AIRPORTS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Ports & Airports');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return {
			buffer,
			filename: 'ports-and-airports-export.xlsx',
		};
	}
}
