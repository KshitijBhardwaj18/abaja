import { Injectable, Logger } from '@nestjs/common';
import type { ParsedPayTermRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { PayTermsParseService } from './pay-terms-parse.service';

@Injectable()
export class PayTermsImportService {
	private readonly logger = new Logger(PayTermsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: PayTermsParseService
	) {}

	async upload(file: Express.Multer.File) {
		const { payTerms } = this.parseService.parsefile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of payTerms) {
				const result = await this.upsert(tx, row);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Payment terms upload: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `Payment terms uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsert(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedPayTermRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.payTerm.findUnique({
			where: { code: row.code },
		});

		await tx.payTerm.upsert({
			where: { code: row.code },
			update: { description: row.description },
			create: { code: row.code, description: row.description },
		});

		return existing ? 'updated' : 'created';
	}
}
