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
		const existing = await tx.item.findFirst({
			where: { type, name: row.name, categoryId },
		});

		if (existing) {
			await tx.item.update({
				where: { id: existing.id },
				data: {
					uom: row.uom,
					hsCode: row.hsCode,
					description: row.description,
					isActive: row.isActive,
				},
			});
			return 'updated';
		}

		const code = await this.itemsService.generateCode(type, tx);
		await tx.item.create({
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
		return 'created';
	}
}
