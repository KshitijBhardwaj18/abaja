import { Module } from '@nestjs/common';
import { AttachmentsModule } from 'src/attachments/attachments.module';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './services/documents.service';

@Module({
	imports: [AttachmentsModule],
	controllers: [DocumentsController],
	providers: [DocumentsService],
})
export class DocumentsModule {}
