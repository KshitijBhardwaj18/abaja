import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SuppliersService } from './suppliers.service';
import { SuppliersParseService } from './suppliers-parse.service';

@Injectable()
export class SuppliersImportService {
	private readonly logger = new Logger(SuppliersImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: SuppliersParseService,
		private readonly suppliersService: SuppliersService
	) {}

	async uploadSuppliers(file: Express.Multer.File, actorId: string) {
		const { suppliers } = this.parseService.parseSuppliers(file.buffer);

		let created = 0;
		let skipped = 0;

		for (const row of suppliers) {
			const existing = await this.prisma.supplier.findUnique({
				where: { email: row.email },
				select: { id: true },
			});

			if (existing) {
				this.logger.warn(
					`Supplier with email '${row.email}' already exists, skipping row`
				);
				skipped++;
				continue;
			}

			const categoryIds = await this.resolveCategoryIds(row.categoryCodes);

			await this.suppliersService.createSupplier(
				{
					name: row.name,
					email: row.email,
					types: row.types,
					country: row.country,
					categoryIds,
				},
				actorId
			);
			created++;
		}

		this.logger.log(`Suppliers upload: ${created} created, ${skipped} skipped`);
		return {
			success: true,
			message: `Suppliers uploaded: ${created} created, ${skipped} skipped (already existed)`,
			created,
			updated: skipped,
		};
	}

	private async resolveCategoryIds(
		categoryCodes?: string[]
	): Promise<string[] | undefined> {
		if (!categoryCodes || categoryCodes.length === 0) return undefined;

		const categories = await this.prisma.category.findMany({
			where: { code: { in: categoryCodes } },
			select: { id: true, code: true },
		});

		const foundCodes = new Set(categories.map((c) => c.code));
		for (const code of categoryCodes) {
			if (!foundCodes.has(code)) {
				this.logger.warn(`Category with code '${code}' not found, skipping`);
			}
		}

		return categories.length > 0 ? categories.map((c) => c.id) : undefined;
	}
}
