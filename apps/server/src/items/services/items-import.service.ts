import { Injectable, Logger } from '@nestjs/common';
import type { ItemType as ItemTypeValue } from '@repo/db';
import { ItemStatus } from '@repo/db';
import type { ParsedItemRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { ItemsService } from './items.service';
import { ItemsParseService } from './items-parse.service';

@Injectable()
export class ItemsImportService {
	private readonly logger = new Logger(ItemsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: ItemsParseService,
		private readonly itemsService: ItemsService
	) {}

	async uploadItems(file: Express.Multer.File, type: ItemTypeValue) {
		const { items } = this.parseService.parseItems(file.buffer, type);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of items) {
				const category = await tx.category.findUnique({
					where: { code: row.categoryCode },
					select: { id: true },
				});

				if (!category) {
					this.logger.warn(
						`Category with code '${row.categoryCode}' not found, skipping row`
					);
					continue;
				}

				const result = await this.upsertItem(tx, row, type, category.id);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(`${type} upload: ${created} created, ${updated} updated`);
		return {
			success: true,
			message: `${type === 'ITEM' ? 'Items' : 'Services'} uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertItem(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedItemRow,
		type: ItemTypeValue,
		categoryId: string
	): Promise<'created' | 'updated'> {
		if (row.code) {
			const existingByCode = await tx.item.findFirst({
				where: { type, code: row.code },
			});

			if (existingByCode) {
				await tx.item.update({
					where: { id: existingByCode.id },
					data: {
						name: row.name,
						uom: row.uom,
						hsCode: row.hsCode,
						description: row.description,
						isActive: row.isActive,
						categoryId,
					},
				});
				await this.linkSites(tx, existingByCode.id, row.siteCodes);
				return 'updated';
			}
		}

		const code = row.code ?? (await this.itemsService.generateCode(type, tx));
		const item = await tx.item.create({
			data: {
				type,
				name: row.name,
				code,
				description: row.description,
				uom: row.uom,
				categoryId,
				hsCode: row.hsCode,
				isActive: row.isActive,
				status: ItemStatus.PENDING_APPROVAL,
			},
		});
		await this.linkSites(tx, item.id, row.siteCodes);
		return 'created';
	}

	private async linkSites(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		itemId: string,
		siteCodes?: string[]
	) {
		if (!siteCodes || siteCodes.length === 0) return;

		const sites = await tx.organisationSite.findMany({
			where: { code: { in: siteCodes } },
			select: { id: true, code: true },
		});

		if (sites.length === 0) return;

		const foundCodes = new Set(sites.map((s) => s.code));
		for (const code of siteCodes) {
			if (!foundCodes.has(code)) {
				this.logger.warn(`Site with code '${code}' not found, skipping`);
			}
		}

		await tx.itemSite.createMany({
			data: sites.map((site) => ({ itemId, siteId: site.id })),
			skipDuplicates: true,
		});
	}
}
