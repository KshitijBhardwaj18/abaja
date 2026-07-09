import { Injectable } from '@nestjs/common';
import { BOX_LABELS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { BoxLabelsQueryDto } from '../dto/box-labels-query.dto';

@Injectable()
export class BoxLabelsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportBoxLabels(
		query: BoxLabelsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.BoxLabelWhereInput = {};

		if (query.ids?.length) where.id = { in: query.ids };
		if (query.isActive !== undefined) where.isActive = query.isActive;

		if (query.search) {
			const s = query.search;
			where.OR = [
				{ code: { contains: s, mode: 'insensitive' } },
				{ refNumber: { contains: s, mode: 'insensitive' } },
				{ description: { contains: s, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.boxLabel.findMany({
			where,
			orderBy: { createdAt: 'desc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.refNumber,
			item.description,
			item.sizeL ?? '',
			item.sizeB ?? '',
			item.sizeH ?? '',
			item.colour ?? '',
			item.board ?? '',
			item.isActive ? 'ACTIVE' : 'INACTIVE',
		]);

		const ws = XLSX.utils.aoa_to_sheet([
			[...BOX_LABELS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Box Labels');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'box-labels-export.xlsx' };
	}
}
