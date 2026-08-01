import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { DailyContractsController } from './daily-contracts.controller';
import { DailyContractsService } from './services/daily-contracts.service';
import { DailyContractsAuditService } from './services/daily-contracts-audit.service';
import { DailyContractsExportService } from './services/daily-contracts-export.service';

@Module({
	imports: [AuditLogsModule],
	controllers: [DailyContractsController],
	providers: [
		DailyContractsService,
		DailyContractsAuditService,
		DailyContractsExportService,
	],
	exports: [DailyContractsService],
})
export class DailyContractsModule {}
