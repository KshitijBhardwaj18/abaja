import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { BoxLabelsController } from './box-labels.controller';
import { BoxLabelsService } from './services/box-labels.service';
import { BoxLabelsExportService } from './services/box-labels-export.service';
import { BoxLabelsImportService } from './services/box-labels-import.service';
import { BoxLabelsParseService } from './services/box-labels-parse.service';

@Module({
	imports: [PrismaModule],
	controllers: [BoxLabelsController],
	providers: [
		BoxLabelsService,
		BoxLabelsExportService,
		BoxLabelsImportService,
		BoxLabelsParseService,
	],
	exports: [BoxLabelsService],
})
export class BoxLabelsModule {}
