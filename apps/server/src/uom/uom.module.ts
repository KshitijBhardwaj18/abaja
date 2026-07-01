import { Module } from '@nestjs/common';
import { UomService } from './services/uom.service';
import { UomExportService } from './services/uom-export.service';
import { UomImportService } from './services/uom-import.service';
import { UomParseService } from './services/uom-parse.service';
import { UomController } from './uom.controller';

@Module({
	controllers: [UomController],
	providers: [UomService, UomParseService, UomImportService, UomExportService],
	exports: [UomService],
})
export class UomModule {}
