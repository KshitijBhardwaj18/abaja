import { Module } from '@nestjs/common';
import { ShipmentsService } from './services/shipments.service';
import { ShipmentsExportService } from './services/shipments-export.service';
import { ShipmentsController } from './shipments.controller';

@Module({
	controllers: [ShipmentsController],
	providers: [ShipmentsService, ShipmentsExportService],
	exports: [ShipmentsService],
})
export class ShipmentsModule {}
