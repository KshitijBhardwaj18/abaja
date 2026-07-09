import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ConversationStatusService } from './services/conversation-status.service';
import { ReplyAnalyzerService } from './services/reply-analyzer.service';

@Module({
	imports: [PrismaModule, LlmModule],
	providers: [ConversationStatusService, ReplyAnalyzerService],
	exports: [ConversationStatusService, ReplyAnalyzerService],
})
export class EmailStatusModule {}
