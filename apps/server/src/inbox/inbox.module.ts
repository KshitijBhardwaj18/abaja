import { Module } from '@nestjs/common';
import { AwsModule } from '../aws/aws.module';
import { EmailStatusModule } from '../email-agent/email-status.module';
import { OutlookModule } from '../outlook/outlook.module';
import { PrismaModule } from '../prisma/prisma.module';
import { InboxController } from './inbox.controller';
import { InboxReadService } from './services/inbox-read.service';
import { InboxWriteService } from './services/inbox-write.service';

@Module({
	imports: [PrismaModule, OutlookModule, AwsModule, EmailStatusModule],
	controllers: [InboxController],
	providers: [InboxReadService, InboxWriteService],
})
export class InboxModule {}
