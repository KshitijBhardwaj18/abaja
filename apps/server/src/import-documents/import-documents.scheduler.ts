import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { ImportDocumentStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { deriveImportDocumentStatus } from './import-documents.utils';

@Injectable()
export class ImportDocumentsScheduler {
	private readonly logger = new Logger(ImportDocumentsScheduler.name);

	constructor(private readonly prisma: PrismaService) {}

	@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
	async syncStatuses() {
		const docs = await this.prisma.importDocument.findMany({
			where: { status: { in: ['ACTIVE', 'EXPIRED', 'USED_UP'] } },
			select: { id: true, status: true, availableQty: true, expiryDate: true },
		});

		const updates: { id: string; status: ImportDocumentStatus }[] = [];

		for (const doc of docs) {
			const derived = deriveImportDocumentStatus({
				isActive: true,
				availableQty:
					doc.availableQty !== null ? Number(doc.availableQty) : null,
				expiryDate: doc.expiryDate,
				currentStatus: doc.status,
			});

			if (derived !== doc.status) {
				updates.push({ id: doc.id, status: derived });
			}
		}

		if (updates.length === 0) return;

		await this.prisma.$transaction(
			updates.map(({ id, status }) =>
				this.prisma.importDocument.update({ where: { id }, data: { status } })
			)
		);

		this.logger.log(`Updated ${updates.length} import document status(es)`);
	}
}
