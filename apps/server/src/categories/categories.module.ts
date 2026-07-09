import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './services/categories.service';
import { CategoriesExportService } from './services/categories-export.service';
import { CategoriesImportService } from './services/categories-import.service';
import { CategoriesParseService } from './services/categories-parse.service';

@Module({
	providers: [
		CategoriesService,
		CategoriesExportService,
		CategoriesImportService,
		CategoriesParseService,
	],
	controllers: [CategoriesController],
})
export class CategoriesModule {}
