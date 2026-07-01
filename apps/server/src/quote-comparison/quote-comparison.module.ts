import { Module } from '@nestjs/common';
import { QuoteComparisonController } from './quote-comparison.controller';
import { QuoteComparisonReadService } from './services/quote-comparison-read.service';
import { QuoteComparisonWriteService } from './services/quote-comparison-write.service';

@Module({
	controllers: [QuoteComparisonController],
	providers: [QuoteComparisonReadService, QuoteComparisonWriteService],
})
export class QuoteComparisonModule {}
