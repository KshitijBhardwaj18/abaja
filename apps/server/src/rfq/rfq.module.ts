import { Module } from '@nestjs/common';
import { OutlookModule } from '../outlook/outlook.module';
import { RfqController } from './rfq.controller';
import { RfqReadService } from './services/rfq-read.service';
import { RfqWriteService } from './services/rfq-write.service';

@Module({
	imports: [OutlookModule],
	controllers: [RfqController],
	providers: [RfqReadService, RfqWriteService],
})
export class RfqModule {}
