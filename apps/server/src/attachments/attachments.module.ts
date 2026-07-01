import { Module } from '@nestjs/common';
import { AwsModule } from 'src/aws/aws.module';
import { AttachmentsController } from './attachments.controller';
import { AttachmentsService } from './services/attachments.service';

@Module({
	imports: [AwsModule],
	providers: [AttachmentsService],
	controllers: [AttachmentsController],
	exports: [AttachmentsService],
})
export class AttachmentsModule {}
