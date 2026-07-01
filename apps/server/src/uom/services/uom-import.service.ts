import { Injectable, Logger } from '@nestjs/common';
import type { ParsedUomRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { UomParseService } from './uom-parse.service';

@Injectable()
export class UomImportService {
	private readonly logger = new Logger(UomImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly uomParseService: UomParseService
	) {}

	async uploadUoms(file: Express.Multer.File) {
		const { uoms } = this.uomParseService.parseUomsFile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const uom of uoms) {
				const result = await this.upsertUom(tx, uom);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`UOM upload complete: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `UOMs uploaded successfully: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertUom(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		uom: ParsedUomRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.uom.findUnique({
			where: { uom: uom.uom },
		});

		await tx.uom.upsert({
			where: { uom: uom.uom },
			update: {
				uomDesc: uom.uomDesc,
				uomClass: uom.uomClass,
				uomClassDesc: uom.uomClassDesc,
			},
			create: {
				uom: uom.uom,
				uomDesc: uom.uomDesc,
				uomClass: uom.uomClass,
				uomClassDesc: uom.uomClassDesc,
			},
		});

		return existing ? 'updated' : 'created';
	}
}
