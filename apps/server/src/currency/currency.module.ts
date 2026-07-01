import { Module } from '@nestjs/common';
import { CurrencyController } from './currency.controller';
import { CurrencyService } from './services/currency.service';
import { CurrencyExportService } from './services/currency-export.service';
import { CurrencyImportService } from './services/currency-import.service';
import { CurrencyParseService } from './services/currency-parse.service';

@Module({
	controllers: [CurrencyController],
	providers: [
		CurrencyService,
		CurrencyParseService,
		CurrencyImportService,
		CurrencyExportService,
	],
	exports: [CurrencyService],
})
export class CurrencyModule {}
