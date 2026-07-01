import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CartonsController } from './cartons.controller';
import { CartonsService } from './services/cartons.service';
import { CartonsExportService } from './services/cartons-export.service';
import { CartonsImportService } from './services/cartons-import.service';
import { CartonsParseService } from './services/cartons-parse.service';

@Module({
	imports: [PrismaModule],
	controllers: [CartonsController],
	providers: [
		CartonsService,
		CartonsExportService,
		CartonsImportService,
		CartonsParseService,
	],
	exports: [CartonsService],
})
export class CartonsModule {}
