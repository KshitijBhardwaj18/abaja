import { Module } from '@nestjs/common';
import { AttachmentsModule } from 'src/attachments/attachments.module';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { CashPurchasesController } from './cash-purchases.controller';
import { CashPurchasesService } from './services/cash-purchases.service';
import { CashPurchasesAuditService } from './services/cash-purchases-audit.service';
import { CashPurchasesExportService } from './services/cash-purchases-export.service';

@Module({
	imports: [AttachmentsModule, AuditLogsModule],
	controllers: [CashPurchasesController],
	providers: [
		CashPurchasesService,
		CashPurchasesAuditService,
		CashPurchasesExportService,
	],
	exports: [CashPurchasesService],
})
export class CashPurchasesModule {}
