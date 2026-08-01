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
import { UomQueryDto } from './dto/uom-query.dto';
import { CreateUomDto, UpdateUomDto } from './dto/update-uom.dto';
import { UomService } from './services/uom.service';
import { UomExportService } from './services/uom-export.service';
import { UomImportService } from './services/uom-import.service';

@ApiTags('UOM')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('uom')
export class UomController {
	constructor(
		private readonly uomService: UomService,
		private readonly uomImportService: UomImportService,
		private readonly uomExportService: UomExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get UOM stats' })
	@RequirePermissions(PERMISSIONS.UOM_VIEW)
	async getStats() {
		return this.uomService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all UOMs' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getUoms() {
		return await this.uomService.getUoms();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export UOMs as Excel' })
	@RequirePermissions(PERMISSIONS.UOM_EXPORT)
	async exportUoms(@Query() query: UomQueryDto, @Res() res: Response) {
		const { buffer, filename } = await this.uomExportService.exportUoms(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get UOMs with pagination' })
	@RequirePermissions(PERMISSIONS.UOM_VIEW)
	async getPaginatedUoms(@Query() query: UomQueryDto) {
		return await this.uomService.getPaginatedUoms(query);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Upload UOMs from CSV/Excel' })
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
	@RequirePermissions(PERMISSIONS.UOM_IMPORT)
	async uploadUoms(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return await this.uomImportService.uploadUoms(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new UOM' })
	@RequirePermissions(PERMISSIONS.UOM_CREATE)
	async createUom(@Body() createUomDto: CreateUomDto) {
		return await this.uomService.createUom(createUomDto);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a UOM by ID' })
	@RequirePermissions(PERMISSIONS.UOM_VIEW)
	async getUomById(@Param('id', ParseUUIDPipe) id: string) {
		return this.uomService.getUomById(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a UOM' })
	@RequirePermissions(PERMISSIONS.UOM_UPDATE)
	async updateUom(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() updateUomDto: UpdateUomDto
	) {
		return await this.uomService.updateUom(id, updateUomDto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a UOM' })
	@RequirePermissions(PERMISSIONS.UOM_DELETE)
	async deleteUom(@Param('id', ParseUUIDPipe) id: string) {
		return this.uomService.deleteUom(id);
	}
}
