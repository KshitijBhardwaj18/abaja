import { Injectable, Logger } from '@nestjs/common';
import type { ParsedAirlineRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { AirlinesParseService } from './airlines-parse.service';

@Injectable()
export class AirlinesImportService {
	private readonly logger = new Logger(AirlinesImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: AirlinesParseService
	) {}

	async upload(file: Express.Multer.File) {
		const { airlines } = this.parseService.parsefile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of airlines) {
				const result = await this.upsert(tx, row);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(`Airlines upload: ${created} created, ${updated} updated`);

		return {
			success: true,
			message: `Airlines uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsert(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedAirlineRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.airline.findUnique({
			where: { code: row.code },
		});

		await tx.airline.upsert({
			where: { code: row.code },
			update: { name: row.name, country: row.country },
			create: { code: row.code, name: row.name, country: row.country },
		});

		return existing ? 'updated' : 'created';
	}
}
