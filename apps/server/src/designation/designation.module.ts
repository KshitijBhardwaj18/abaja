import { Module } from '@nestjs/common';
import { DesignationController } from './designation.controller';
import { DesignationService } from './services/designation.service';

@Module({
	providers: [DesignationService],
	controllers: [DesignationController],
})
export class DesignationModule {}
