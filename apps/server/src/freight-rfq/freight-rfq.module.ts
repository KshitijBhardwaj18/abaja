import { Module } from '@nestjs/common';
import { FreightRfqController } from './freight-rfq.controller';
import { FreightRfqService } from './services/freight-rfq.service';

@Module({
	providers: [FreightRfqService],
	controllers: [FreightRfqController],
})
export class FreightRfqModule {}
