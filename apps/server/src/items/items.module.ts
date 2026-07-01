import { Module } from '@nestjs/common';
import { ItemsController } from './items.controller';
import { ItemsService } from './services/items.service';
import { ItemsExportService } from './services/items-export.service';

@Module({
	providers: [ItemsService, ItemsExportService],
	controllers: [ItemsController],
})
export class ItemsModule {}
