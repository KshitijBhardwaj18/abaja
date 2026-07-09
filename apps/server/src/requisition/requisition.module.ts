import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { ItemsService } from 'src/items/services/items.service';
import { RequisitionController } from './requisition.controller';
import { MainRequisitionReadService } from './services/main-requisition-read.service';
import { MainRequisitionWriteService } from './services/main-requisition-write.service';
import { RequisitionWriteService } from './services/requisition-write.service';
import { RequisitionsExportService } from './services/requisitions-export.service';

@Module({
	imports: [AuditLogsModule],
	controllers: [RequisitionController],
	providers: [
		MainRequisitionReadService,
		MainRequisitionWriteService,
		RequisitionWriteService,
		RequisitionsExportService,
		ItemsService,
	],
})
export class RequisitionModule {}
