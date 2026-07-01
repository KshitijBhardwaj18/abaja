import { Module } from '@nestjs/common';
import { PoController } from './po.controller';
import { GrnService } from './services/grn.service';
import { PoService } from './services/po.service';

@Module({
	providers: [PoService, GrnService],
	controllers: [PoController],
})
export class PoModule {}
