import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { QuoteComparisonController } from './quote-comparison.controller';
import { QuoteComparisonReadService } from './services/quote-comparison-read.service';
import { QuoteComparisonWriteService } from './services/quote-comparison-write.service';

@Module({
	imports: [AuditLogsModule],
	controllers: [QuoteComparisonController],
	providers: [QuoteComparisonReadService, QuoteComparisonWriteService],
})
export class QuoteComparisonModule {}
