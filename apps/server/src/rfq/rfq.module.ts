import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { OutlookModule } from '../outlook/outlook.module';
import { RfqController } from './rfq.controller';
import { RfqReadService } from './services/rfq-read.service';
import { RfqWriteService } from './services/rfq-write.service';

@Module({
	imports: [OutlookModule, AuditLogsModule],
	controllers: [RfqController],
	providers: [RfqReadService, RfqWriteService],
})
export class RfqModule {}
