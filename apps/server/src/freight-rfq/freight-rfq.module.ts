import { Module } from '@nestjs/common';
import { ShipmentsModule } from 'src/shipments/shipments.module';
import { FreightRfqController } from './freight-rfq.controller';
import { FreightRfqService } from './services/freight-rfq.service';

@Module({
	imports: [ShipmentsModule],
	providers: [FreightRfqService],
	controllers: [FreightRfqController],
})
export class FreightRfqModule {}
