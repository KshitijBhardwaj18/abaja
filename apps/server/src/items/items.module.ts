import { Module } from '@nestjs/common';
import { ItemsController } from './items.controller';
import { ItemsService } from './services/items.service';
import { ItemsExportService } from './services/items-export.service';
import { ItemsImportService } from './services/items-import.service';
import { ItemsParseService } from './services/items-parse.service';

@Module({
	providers: [
		ItemsService,
		ItemsExportService,
		ItemsImportService,
		ItemsParseService,
	],
	controllers: [ItemsController],
})
export class ItemsModule {}
