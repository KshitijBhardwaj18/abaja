import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoriesService } from './categories.service';
import { CategoriesParseService } from './categories-parse.service';

@Injectable()
export class CategoriesImportService {
	private readonly logger = new Logger(CategoriesImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: CategoriesParseService,
		private readonly categoriesService: CategoriesService
	) {}

	async uploadCategories(file: Express.Multer.File) {
		const { categories } = this.parseService.parseCategories(file.buffer);

		let created = 0;
		let updated = 0;

		for (const row of categories) {
			const existing = await this.prisma.category.findUnique({
				where: { code: row.code },
				select: { id: true },
			});

			if (existing) {
				await this.categoriesService.updateCategory(existing.id, {
					name: row.name,
					description: row.description,
					isActive: row.isActive,
				});
				updated++;
			} else {
				await this.categoriesService.createCategory({
					code: row.code,
					name: row.name,
					description: row.description,
					isActive: row.isActive,
				});
				created++;
			}
		}

		this.logger.log(
			`Categories upload: ${created} created, ${updated} updated`
		);
		return {
			success: true,
			message: `Categories uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}
}
