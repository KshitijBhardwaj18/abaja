import { Module } from '@nestjs/common';
import { RfqController } from './rfq.controller';
import { RfqReadService } from './services/rfq-read.service';
import { RfqWriteService } from './services/rfq-write.service';

@Module({
	controllers: [RfqController],
	providers: [RfqReadService, RfqWriteService],
})
export class RfqModule {}
