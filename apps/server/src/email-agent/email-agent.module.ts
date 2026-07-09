import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AwsModule } from '../aws/aws.module';
import { LlmModule } from '../llm/llm.module';
import { OutlookModule } from '../outlook/outlook.module';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailStatusModule } from './email-status.module';
import { AttachmentParserService } from './services/attachment-parser.service';
import { DrafterService } from './services/drafter.service';
import { EmailWatcherService } from './services/email-watcher.service';
import { ExtractorService } from './services/extractor.service';
import { InboundEmailConsumer } from './services/inbound-email.consumer';
import { MatcherService } from './services/matcher.service';
import { SqsService } from './services/sqs.service';

@Module({
	imports: [
		ScheduleModule.forRoot(),
		PrismaModule,
		OutlookModule,
		LlmModule,
		AwsModule,
		EmailStatusModule,
	],
	providers: [
		SqsService,
		EmailWatcherService,
		InboundEmailConsumer,
		MatcherService,
		ExtractorService,
		DrafterService,
		AttachmentParserService,
	],
})
export class EmailAgentModule {}
