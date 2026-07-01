import { Injectable, Logger } from '@nestjs/common';
import type { ParsedExemptionRow, ParsedPermitRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { deriveImportDocumentStatus } from '../import-documents.utils';
import { ImportDocumentsParseService } from './import-documents-parse.service';

@Injectable()
export class ImportDocumentsImportService {
	private readonly logger = new Logger(ImportDocumentsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: ImportDocumentsParseService
	) {}

	async uploadPermits(file: Express.Multer.File) {
		const { permits } = this.parseService.parsePermits(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of permits) {
				const org = await tx.organisation.findUnique({
					where: { code: row.organisationCode },
					select: { id: true },
				});

				if (!org) {
					this.logger.warn(
						`Organisation with code '${row.organisationCode}' not found, skipping row`
					);
					continue;
				}

				const result = await this.upsertPermit(tx, row, org.id);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(`Permits upload: ${created} created, ${updated} updated`);
		return {
			success: true,
			message: `Permits uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	async uploadExemptions(file: Express.Multer.File) {
		const { exemptions } = this.parseService.parseExemptions(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of exemptions) {
				const org = await tx.organisation.findUnique({
					where: { code: row.organisationCode },
					select: { id: true },
				});

				if (!org) {
					this.logger.warn(
						`Organisation with code '${row.organisationCode}' not found, skipping row`
					);
					continue;
				}

				const result = await this.upsertExemption(tx, row, org.id);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Exemptions upload: ${created} created, ${updated} updated`
		);
		return {
			success: true,
			message: `Exemptions uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertPermit(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedPermitRow,
		organisationId: string
	): Promise<'created' | 'updated'> {
		const existing = await tx.importDocument.findFirst({
			where: {
				type: 'PERMIT',
				organisationId,
				hsCode: row.hsCode,
				permitNumber: row.permitNumber,
			},
		});

		const expiryDate = row.expiryDate ? new Date(row.expiryDate) : undefined;
		const status = deriveImportDocumentStatus({
			isActive: true,
			availableQty: row.availableQty,
			expiryDate,
		});

		const data = {
			type: 'PERMIT' as const,
			organisationId,
			hsCode: row.hsCode,
			permitNumber: row.permitNumber,
			itemDescription: row.itemDescription,
			tradeName: row.tradeName,
			manufacturer: row.manufacturer,
			originalQty: row.originalQty,
			originalUom: row.originalUom,
			availableQty: row.availableQty,
			availableUom: row.availableUom,
			expiryDate,
			notes: row.notes,
			status,
		};

		if (existing) {
			await tx.importDocument.update({ where: { id: existing.id }, data });
			return 'updated';
		}

		await tx.importDocument.create({ data });
		return 'created';
	}

	private async upsertExemption(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedExemptionRow,
		organisationId: string
	): Promise<'created' | 'updated'> {
		const existing = await tx.importDocument.findFirst({
			where: {
				type: 'EXEMPTION',
				organisationId,
				hsCode: row.hsCode,
				...(row.exemptionNumber
					? { exemptionNumber: row.exemptionNumber }
					: {}),
			},
		});

		const expiryDate = row.expiryDate ? new Date(row.expiryDate) : undefined;
		const status = deriveImportDocumentStatus({
			isActive: true,
			availableQty: row.availableQty ?? null,
			expiryDate,
		});

		const data = {
			type: 'EXEMPTION' as const,
			organisationId,
			category: row.category,
			hsCode: row.hsCode,
			exemptionNumber: row.exemptionNumber,
			itemDescription: row.itemDescription,
			originalQty: row.originalQty,
			originalUom: row.originalUom,
			availableQty: row.availableQty,
			availableUom: row.availableUom,
			expiryDate,
			notes: row.notes,
			status,
		};

		if (existing) {
			await tx.importDocument.update({ where: { id: existing.id }, data });
			return 'updated';
		}

		await tx.importDocument.create({ data });
		return 'created';
	}
}
