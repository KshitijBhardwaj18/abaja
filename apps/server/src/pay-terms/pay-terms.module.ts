import { Module } from '@nestjs/common';
import { PayTermsController } from './pay-terms.controller';
import { PayTermsService } from './services/pay-terms.service';
import { PayTermsExportService } from './services/pay-terms-export.service';
import { PayTermsImportService } from './services/pay-terms-import.service';
import { PayTermsParseService } from './services/pay-terms-parse.service';

@Module({
	controllers: [PayTermsController],
	providers: [
		PayTermsService,
		PayTermsParseService,
		PayTermsImportService,
		PayTermsExportService,
	],
	exports: [PayTermsService],
})
export class PayTermsModule {}
