import { Module } from '@nestjs/common';
import { PortsAndAirportsController } from './ports-and-airports.controller';
import { PortsAndAirportsService } from './services/ports-and-airports.service';
import { PortsAndAirportsExportService } from './services/ports-and-airports-export.service';
import { PortsAndAirportsImportService } from './services/ports-and-airports-import.service';
import { PortsAndAirportsParseService } from './services/ports-and-airports-parse.service';

@Module({
	controllers: [PortsAndAirportsController],
	providers: [
		PortsAndAirportsService,
		PortsAndAirportsParseService,
		PortsAndAirportsImportService,
		PortsAndAirportsExportService,
	],
	exports: [PortsAndAirportsService],
})
export class PortsAndAirportsModule {}
