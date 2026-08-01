import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { BillingController } from './billing.controller';
import { BillingService } from './services/billing.service';
import { BillingAuditService } from './services/billing-audit.service';

@Module({
	imports: [AuditLogsModule],
	controllers: [BillingController],
	providers: [BillingService, BillingAuditService],
	exports: [BillingService],
})
export class BillingModule {}
