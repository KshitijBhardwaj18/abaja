import { Module } from '@nestjs/common';
import { TrackingService } from './services/tracking.service';
import { TrackingController } from './tracking.controller';

@Module({
	controllers: [TrackingController],
	providers: [TrackingService],
})
export class TrackingModule {}
