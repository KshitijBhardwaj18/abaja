import { Module } from '@nestjs/common';
import { ContainerTypesController } from './container-types.controller';
import { ContainerTypesService } from './services/container-types.service';
import { ContainerTypesExportService } from './services/container-types-export.service';
import { ContainerTypesImportService } from './services/container-types-import.service';
import { ContainerTypesParseService } from './services/container-types-parse.service';

@Module({
	controllers: [ContainerTypesController],
	providers: [
		ContainerTypesService,
		ContainerTypesExportService,
		ContainerTypesImportService,
		ContainerTypesParseService,
	],
	exports: [ContainerTypesService],
})
export class ContainerTypesModule {}
