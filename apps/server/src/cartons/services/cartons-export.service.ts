import { Injectable } from '@nestjs/common';
import { CARTONS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { CartonsQueryDto } from '../dto/cartons-query.dto';

@Injectable()
export class CartonsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportCartons(
		query: CartonsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.CartonWhereInput = {};

		if (query.ids?.length) where.id = { in: query.ids };
		if (query.isActive !== undefined) where.isActive = query.isActive;

		if (query.search) {
			const s = query.search;
			where.OR = [
				{ code: { contains: s, mode: 'insensitive' } },
				{ name: { contains: s, mode: 'insensitive' } },
				{ boxType: { contains: s, mode: 'insensitive' } },
				{ organisation: { name: { contains: s, mode: 'insensitive' } } },
			];
		}

		const items = await this.prisma.carton.findMany({
			where,
			include: {
				organisation: { select: { code: true } },
				category: { select: { code: true } },
			},
			orderBy: { createdAt: 'desc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.name ?? '',
			item.organisation.code,
			item.category?.code ?? '',
			item.description ?? '',
			item.boxType ?? '',
			item.topLiner ?? '',
			item.fluteType ?? '',
			item.plyCount ?? '',
			item.printFinish ?? '',
			item.gsm ?? '',
			item.lengthMm ?? '',
			item.widthMm ?? '',
			item.heightMm ?? '',
			item.uom ?? '',
			item.isActive ? 'ACTIVE' : 'INACTIVE',
		]);

		const ws = XLSX.utils.aoa_to_sheet([[...CARTONS_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Cartons');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'cartons-export.xlsx' };
	}
}
