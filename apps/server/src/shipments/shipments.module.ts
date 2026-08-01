import { Module } from '@nestjs/common';
import { ShipmentsService } from './services/shipments.service';
import { ShipmentsAuditService } from './services/shipments-audit.service';
import { ShipmentsExportService } from './services/shipments-export.service';
import { ShipmentsController } from './shipments.controller';

@Module({
	controllers: [ShipmentsController],
	providers: [ShipmentsService, ShipmentsExportService, ShipmentsAuditService],
	exports: [ShipmentsService, ShipmentsAuditService],
})
export class ShipmentsModule {}
