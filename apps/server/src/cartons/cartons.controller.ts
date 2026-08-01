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
import { CartonsQueryDto } from './dto/cartons-query.dto';
import { CreateCartonDto, UpdateCartonDto } from './dto/create-carton.dto';
import { CartonsService } from './services/cartons.service';
import { CartonsExportService } from './services/cartons-export.service';
import { CartonsImportService } from './services/cartons-import.service';

@ApiTags('Cartons')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('cartons')
export class CartonsController {
	constructor(
		private readonly service: CartonsService,
		private readonly importService: CartonsImportService,
		private readonly exportService: CartonsExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get carton stats' })
	@RequirePermissions(PERMISSIONS.CARTONS_VIEW)
	async getStats() {
		return this.service.getStats();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export cartons as Excel' })
	@RequirePermissions(PERMISSIONS.CARTONS_VIEW)
	async exportCartons(@Query() query: CartonsQueryDto, @Res() res: Response) {
		const { buffer, filename } = await this.exportService.exportCartons(query);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all cartons (no pagination)' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllCartons() {
		return this.service.getAllCartons();
	}

	@Get()
	@ApiOperation({ summary: 'Get cartons with pagination and filters' })
	@RequirePermissions(PERMISSIONS.CARTONS_VIEW)
	async getCartons(@Query() query: CartonsQueryDto) {
		return this.service.getCartons(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a carton by id' })
	@RequirePermissions(PERMISSIONS.CARTONS_VIEW)
	async getCartonById(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.getCartonById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import cartons from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.CARTONS_IMPORT)
	async uploadCartons(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadCartons(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new carton' })
	@RequirePermissions(PERMISSIONS.CARTONS_CREATE)
	async createCarton(@Body() dto: CreateCartonDto) {
		return this.service.createCarton(dto);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a carton' })
	@RequirePermissions(PERMISSIONS.CARTONS_UPDATE)
	async updateCarton(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateCartonDto
	) {
		return this.service.updateCarton(id, dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle carton active status' })
	@RequirePermissions(PERMISSIONS.CARTONS_UPDATE)
	async toggleCartonActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.toggleActive(id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a carton' })
	@RequirePermissions(PERMISSIONS.CARTONS_DELETE)
	async deleteCarton(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.deleteCarton(id);
	}
}
