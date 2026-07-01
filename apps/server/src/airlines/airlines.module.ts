import { Module } from '@nestjs/common';
import { AirlinesController } from './airlines.controller';
import { AirlinesService } from './services/airlines.service';
import { AirlinesExportService } from './services/airlines-export.service';
import { AirlinesImportService } from './services/airlines-import.service';
import { AirlinesParseService } from './services/airlines-parse.service';

@Module({
	controllers: [AirlinesController],
	providers: [
		AirlinesService,
		AirlinesExportService,
		AirlinesImportService,
		AirlinesParseService,
	],
	exports: [AirlinesService],
})
export class AirlinesModule {}
