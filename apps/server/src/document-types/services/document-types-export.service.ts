import { Injectable } from '@nestjs/common';
import { DOCUMENT_TYPE_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { DocumentTypesQueryDto } from '../dto/document-types-query.dto';

@Injectable()
export class DocumentTypesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportDocumentTypes(
		query: DocumentTypesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.DocumentTypeWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{
					description: {
						contains: query.search,
						mode: 'insensitive',
					},
				},
			];
		}

		const items = await this.prisma.documentType.findMany({
			where,
			orderBy: { name: 'asc' },
		});

		const rows = items.map((item) => [
			item.name,
			item.description ?? '',
			item.isActive ? 'Active' : 'Inactive',
		]);

		const ws = XLSX.utils.aoa_to_sheet([
			[...DOCUMENT_TYPE_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Document Types');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'document-types-export.xlsx' };
	}
}
