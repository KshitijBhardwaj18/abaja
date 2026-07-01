import { Injectable, Logger } from '@nestjs/common';
import type { CartonStatus } from '@repo/db';
import type { ParsedCartonRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { CartonsParseService } from './cartons-parse.service';

@Injectable()
export class CartonsImportService {
	private readonly logger = new Logger(CartonsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: CartonsParseService
	) {}

	async uploadCartons(file: Express.Multer.File) {
		const { cartons } = this.parseService.parseCartons(file.buffer);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of cartons) {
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

				let categoryId: string | undefined;
				if (row.categoryCode) {
					const cat = await tx.category.findUnique({
						where: { code: row.categoryCode },
						select: { id: true },
					});
					if (cat) {
						categoryId = cat.id;
					} else {
						this.logger.warn(
							`Category with code '${row.categoryCode}' not found, proceeding without category`
						);
					}
				}

				const result = await this.upsertCarton(tx, row, org.id, categoryId);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(`Cartons upload: ${created} created, ${updated} updated`);
		return {
			success: true,
			message: `Cartons uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertCarton(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedCartonRow,
		organisationId: string,
		categoryId: string | undefined
	): Promise<'created' | 'updated'> {
		const existing = await tx.carton.findUnique({ where: { code: row.code } });

		const status: CartonStatus = row.status;

		const data = {
			code: row.code,
			name: row.name,
			organisationId,
			categoryId,
			description: row.description,
			boxType: row.boxType,
			topLiner: row.topLiner,
			fluteType: row.fluteType,
			plyCount: row.plyCount,
			printFinish: row.printFinish,
			gsm: row.gsm,
			lengthMm: row.lengthMm,
			widthMm: row.widthMm,
			heightMm: row.heightMm,
			uom: row.uom,
			status,
		};

		if (existing) {
			await tx.carton.update({ where: { id: existing.id }, data });
			return 'updated';
		}

		await tx.carton.create({ data });
		return 'created';
	}
}
