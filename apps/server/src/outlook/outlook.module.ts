import { Logger, Module } from '@nestjs/common';
import { config } from 'src/common/env-config';
import { EwsMailboxService } from './ews-mailbox.service';
import { MailboxAuthService } from './mailbox-auth.service';
import { GraphMailboxService, OutlookService } from './outlook.service';

@Module({
	providers: [
		MailboxAuthService,
		GraphMailboxService,
		EwsMailboxService,
		{
			provide: OutlookService,
			useFactory: (
				graph: GraphMailboxService,
				ews: EwsMailboxService
			): OutlookService => {
				const provider = config.mailboxProvider === 'ews' ? ews : graph;
				new Logger('OutlookModule').log(
					`Mailbox provider: ${config.mailboxProvider}`
				);
				return provider;
			},
			inject: [GraphMailboxService, EwsMailboxService],
		},
	],
	exports: [OutlookService],
})
export class OutlookModule {}
