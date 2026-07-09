import { Module } from '@nestjs/common';
import { MailboxAuthService } from './mailbox-auth.service';
import { OutlookService } from './outlook.service';

@Module({
	providers: [MailboxAuthService, OutlookService],
	exports: [OutlookService],
})
export class OutlookModule {}
