import { Injectable } from '@nestjs/common';
import {
	EXEMPTIONS_EXPORT_HEADERS,
	PERMITS_EXPORT_HEADERS,
} from '@repo/constants';
import type { ImportDocumentType, Prisma } from '@repo/db';
import { formatDate } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { ImportDocumentsQueryDto } from '../dto/import-documents-query.dto';

@Injectable()
export class ImportDocumentsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportDocuments(
		type: ImportDocumentType,
		query: ImportDocumentsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.ImportDocumentWhereInput = { type };

		if (query.search) {
			const search = query.search;
			if (type === 'PERMIT') {
				where.OR = [
					{ hsCode: { contains: search, mode: 'insensitive' } },
					{ permitNumber: { contains: search, mode: 'insensitive' } },
					{ itemDescription: { contains: search, mode: 'insensitive' } },
					{ tradeName: { contains: search, mode: 'insensitive' } },
					{
						organisation: {
							name: { contains: search, mode: 'insensitive' },
						},
					},
				];
			} else {
				where.OR = [
					{ hsCode: { contains: search, mode: 'insensitive' } },
					{ exemptionNumber: { contains: search, mode: 'insensitive' } },
					{ itemDescription: { contains: search, mode: 'insensitive' } },
					{ category: { contains: search, mode: 'insensitive' } },
					{
						organisation: {
							name: { contains: search, mode: 'insensitive' },
						},
					},
				];
			}
		}

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}

		if (query.status) {
			where.status = query.status;
		}

		const items = await this.prisma.importDocument.findMany({
			where,
			include: { organisation: { select: { code: true } } },
			orderBy: { createdAt: 'desc' },
		});

		let rows: (string | number)[][];
		let sheetName: string;
		let filename: string;
		let headers: readonly string[];

		if (type === 'PERMIT') {
			headers = PERMITS_EXPORT_HEADERS;
			sheetName = 'Permits';
			filename = 'permits-export.xlsx';
			rows = items.map((item) => [
				item.organisation.code,
				item.hsCode,
				item.permitNumber ?? '',
				item.itemDescription,
				item.tradeName ?? '',
				item.manufacturer ?? '',
				item.originalQty != null ? Number(item.originalQty) : '',
				item.originalUom ?? '',
				item.availableQty != null ? Number(item.availableQty) : '',
				item.availableUom ?? '',
				formatDate(item.expiryDate) ?? '',
				item.notes ?? '',
				item.status,
			]);
		} else {
			headers = EXEMPTIONS_EXPORT_HEADERS;
			sheetName = 'Exemptions';
			filename = 'exemptions-export.xlsx';
			rows = items.map((item) => [
				item.organisation.code,
				item.category ?? '',
				item.hsCode,
				item.exemptionNumber ?? '',
				item.itemDescription,
				item.originalQty != null ? Number(item.originalQty) : '',
				item.originalUom ?? '',
				item.availableQty != null ? Number(item.availableQty) : '',
				item.availableUom ?? '',
				formatDate(item.expiryDate) ?? '',
				item.notes ?? '',
				item.status,
			]);
		}

		const ws = XLSX.utils.aoa_to_sheet([[...headers], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, sheetName);

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename };
	}
}
