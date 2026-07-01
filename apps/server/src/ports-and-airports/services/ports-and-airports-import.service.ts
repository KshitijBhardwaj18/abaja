import { Injectable, Logger } from '@nestjs/common';
import type { ParsedPortAndAirportRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { PortsAndAirportsParseService } from './ports-and-airports-parse.service';

@Injectable()
export class PortsAndAirportsImportService {
	private readonly logger = new Logger(PortsAndAirportsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: PortsAndAirportsParseService
	) {}

	async upload(file: Express.Multer.File) {
		const { items } = this.parseService.parseFile(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const item of items) {
				const result = await this.upsertItem(tx, item);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Ports & Airports upload complete: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `Ports & Airports uploaded successfully: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertItem(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		item: ParsedPortAndAirportRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.portAndAirport.findUnique({
			where: { code: item.code },
		});

		await tx.portAndAirport.upsert({
			where: { code: item.code },
			update: {
				type: item.type,
				name: item.name,
				city: item.city,
				country: item.country,
			},
			create: {
				type: item.type,
				code: item.code,
				name: item.name,
				city: item.city,
				country: item.country,
			},
		});

		return existing ? 'updated' : 'created';
	}
}
