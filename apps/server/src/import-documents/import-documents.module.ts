import { Module } from '@nestjs/common';
import { AttachmentsService } from 'src/attachments/services/attachments.service';
import { AwsModule } from 'src/aws/aws.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ImportDocumentsController } from './import-documents.controller';
import { ImportDocumentsScheduler } from './import-documents.scheduler';
import { ImportDocumentsService } from './services/import-documents.service';
import { ImportDocumentsExportService } from './services/import-documents-export.service';
import { ImportDocumentsImportService } from './services/import-documents-import.service';
import { ImportDocumentsParseService } from './services/import-documents-parse.service';

@Module({
	imports: [PrismaModule, AwsModule],
	controllers: [ImportDocumentsController],
	providers: [
		AttachmentsService,
		ImportDocumentsService,
		ImportDocumentsScheduler,
		ImportDocumentsParseService,
		ImportDocumentsImportService,
		ImportDocumentsExportService,
	],
	exports: [ImportDocumentsService],
})
export class ImportDocumentsModule {}
