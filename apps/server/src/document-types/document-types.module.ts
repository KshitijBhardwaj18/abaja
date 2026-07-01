import { Module } from '@nestjs/common';
import { DocumentTypesController } from './document-types.controller';
import { DocumentTypesService } from './services/document-types.service';
import { DocumentTypesExportService } from './services/document-types-export.service';
import { DocumentTypesImportService } from './services/document-types-import.service';
import { DocumentTypesParseService } from './services/document-types-parse.service';

@Module({
	controllers: [DocumentTypesController],
	providers: [
		DocumentTypesService,
		DocumentTypesExportService,
		DocumentTypesImportService,
		DocumentTypesParseService,
	],
	exports: [DocumentTypesService],
})
export class DocumentTypesModule {}
