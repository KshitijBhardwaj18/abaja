import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { FreightPoController } from './freight-po.controller';
import { FreightPoService } from './services/freight-po.service';

@Module({
	imports: [PrismaModule],
	providers: [FreightPoService],
	controllers: [FreightPoController],
})
export class FreightPoModule {}
