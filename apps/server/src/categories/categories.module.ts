import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './services/categories.service';
import { CategoriesExportService } from './services/categories-export.service';

@Module({
	providers: [CategoriesService, CategoriesExportService],
	controllers: [CategoriesController],
})
export class CategoriesModule {}
