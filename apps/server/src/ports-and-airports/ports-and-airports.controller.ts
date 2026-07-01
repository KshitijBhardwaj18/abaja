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
import {
	CreatePortAndAirportDto,
	UpdatePortAndAirportDto,
} from './dto/create-port-and-airport.dto';
import { PortsAndAirportsQueryDto } from './dto/ports-and-airports-query.dto';
import { PortsAndAirportsService } from './services/ports-and-airports.service';
import { PortsAndAirportsExportService } from './services/ports-and-airports-export.service';
import { PortsAndAirportsImportService } from './services/ports-and-airports-import.service';

@ApiTags('Ports & Airports')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('ports-and-airports')
export class PortsAndAirportsController {
	constructor(
		private readonly portsAndAirportsService: PortsAndAirportsService,
		private readonly importService: PortsAndAirportsImportService,
		private readonly exportService: PortsAndAirportsExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get ports and airports stats' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_VIEW)
	async getStats() {
		return this.portsAndAirportsService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all ports and airports' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_VIEW)
	async getAllPortsAndAirports() {
		return this.portsAndAirportsService.getAllPortsAndAirports();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export ports and airports as Excel' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_EXPORT)
	async exportPortsAndAirports(
		@Query() query: PortsAndAirportsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportPortsAndAirports(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});

		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get ports and airports with pagination' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_VIEW)
	async getPortsAndAirports(@Query() query: PortsAndAirportsQueryDto) {
		return this.portsAndAirportsService.getPortsAndAirports(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a port/airport by ID' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_VIEW)
	async getById(@Param('id', ParseUUIDPipe) id: string) {
		return this.portsAndAirportsService.getById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Upload ports and airports from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: {
				file: { type: 'string', format: 'binary' },
			},
		},
	})
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_IMPORT)
	async uploadPortsAndAirports(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return this.importService.upload(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new port or airport' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_CREATE)
	async createPortAndAirport(@Body() dto: CreatePortAndAirportDto) {
		return this.portsAndAirportsService.createPortAndAirport(dto);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a port or airport' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_UPDATE)
	async updatePortAndAirport(
		@Param('id') id: string,
		@Body() dto: UpdatePortAndAirportDto
	) {
		return this.portsAndAirportsService.updatePortAndAirport(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a port or airport' })
	@RequirePermissions(PERMISSIONS.PORTS_AND_AIRPORTS_DELETE)
	async removePortAndAirport(@Param('id') id: string) {
		return this.portsAndAirportsService.removePortAndAirport(id);
	}
}
