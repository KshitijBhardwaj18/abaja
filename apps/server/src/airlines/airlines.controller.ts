import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	Res,
	UploadedFile,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
	ApiBody,
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AirlinesQueryDto } from './dto/airlines-query.dto';
import { CreateAirlineDto, UpdateAirlineDto } from './dto/create-airline.dto';
import { AirlinesService } from './services/airlines.service';
import { AirlinesExportService } from './services/airlines-export.service';
import { AirlinesImportService } from './services/airlines-import.service';

@ApiTags('Airlines')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('airlines')
export class AirlinesController {
	constructor(
		private readonly airlinesService: AirlinesService,
		private readonly exportService: AirlinesExportService,
		private readonly importService: AirlinesImportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get airline stats' })
	@RequirePermissions(PERMISSIONS.AIRLINES_VIEW)
	async getStats() {
		return this.airlinesService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all airlines' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllAirlines() {
		return this.airlinesService.getAllAirlines();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export airlines as Excel' })
	@RequirePermissions(PERMISSIONS.AIRLINES_EXPORT)
	async exportAirlines(@Query() query: AirlinesQueryDto, @Res() res: Response) {
		const { buffer, filename } = await this.exportService.exportAirlines(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get airlines with pagination' })
	@RequirePermissions(PERMISSIONS.AIRLINES_VIEW)
	async getAirlines(@Query() query: AirlinesQueryDto) {
		return this.airlinesService.getAirlines(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get an airline by ID' })
	@RequirePermissions(PERMISSIONS.AIRLINES_VIEW)
	async getAirlineById(@Param('id', ParseUUIDPipe) id: string) {
		return this.airlinesService.getAirlineById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import airlines from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.AIRLINES_IMPORT)
	async uploadAirlines(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return this.importService.upload(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create an airline' })
	@RequirePermissions(PERMISSIONS.AIRLINES_CREATE)
	async createAirline(@Body() dto: CreateAirlineDto) {
		return this.airlinesService.createAirline(dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle airline active status' })
	@RequirePermissions(PERMISSIONS.AIRLINES_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.airlinesService.toggleActive(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update an airline' })
	@RequirePermissions(PERMISSIONS.AIRLINES_UPDATE)
	async updateAirline(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateAirlineDto
	) {
		return this.airlinesService.updateAirline(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete an airline' })
	@RequirePermissions(PERMISSIONS.AIRLINES_DELETE)
	async deleteAirline(@Param('id', ParseUUIDPipe) id: string) {
		return this.airlinesService.deleteAirline(id);
	}
}
