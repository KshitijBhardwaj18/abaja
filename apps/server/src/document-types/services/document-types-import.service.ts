import { Injectable, Logger } from '@nestjs/common';
import type { ParsedDocumentTypeRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { DocumentTypesParseService } from './document-types-parse.service';

@Injectable()
export class DocumentTypesImportService {
	private readonly logger = new Logger(DocumentTypesImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: DocumentTypesParseService
	) {}

	async upload(file: Express.Multer.File) {
		const { documentTypes } = this.parseService.parsefile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of documentTypes) {
				const result = await this.upsert(tx, row);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Document types upload: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `Document types uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsert(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedDocumentTypeRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.documentType.findFirst({
			where: { name: { equals: row.name, mode: 'insensitive' } },
		});

		if (existing) {
			await tx.documentType.update({
				where: { id: existing.id },
				data: { name: row.name, description: row.description },
			});
			return 'updated';
		}

		await tx.documentType.create({
			data: { name: row.name, description: row.description },
		});
		return 'created';
	}
}
