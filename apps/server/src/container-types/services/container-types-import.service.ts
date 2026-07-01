import { Injectable, Logger } from '@nestjs/common';
import type { ParsedContainerTypeRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { ContainerTypesParseService } from './container-types-parse.service';

@Injectable()
export class ContainerTypesImportService {
	private readonly logger = new Logger(ContainerTypesImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: ContainerTypesParseService
	) {}

	async upload(file: Express.Multer.File) {
		const { containerTypes } = this.parseService.parsefile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of containerTypes) {
				const result = await this.upsert(tx, row);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Container types upload: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `Container types uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsert(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedContainerTypeRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.containerType.findFirst({
			where: { name: { equals: row.name, mode: 'insensitive' } },
		});

		if (existing) {
			await tx.containerType.update({
				where: { id: existing.id },
				data: { name: row.name, description: row.description },
			});
			return 'updated';
		}

		await tx.containerType.create({
			data: { name: row.name, description: row.description },
		});
		return 'created';
	}
}
