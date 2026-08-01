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
import { BoxLabelsQueryDto } from './dto/box-labels-query.dto';
import {
	CreateBoxLabelDto,
	UpdateBoxLabelDto,
} from './dto/create-box-label.dto';
import { BoxLabelsService } from './services/box-labels.service';
import { BoxLabelsExportService } from './services/box-labels-export.service';
import { BoxLabelsImportService } from './services/box-labels-import.service';

@ApiTags('Box Labels')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('box-labels')
export class BoxLabelsController {
	constructor(
		private readonly service: BoxLabelsService,
		private readonly importService: BoxLabelsImportService,
		private readonly exportService: BoxLabelsExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get box/label stats' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_VIEW)
	async getStats() {
		return this.service.getStats();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export box/labels as Excel' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_VIEW)
	async exportBoxLabels(
		@Query() query: BoxLabelsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportBoxLabels(query);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all box/labels (no pagination)' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllBoxLabels() {
		return this.service.getAllBoxLabels();
	}

	@Get()
	@ApiOperation({ summary: 'Get box/labels with pagination and filters' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_VIEW)
	async getBoxLabels(@Query() query: BoxLabelsQueryDto) {
		return this.service.getBoxLabels(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a box/label by id' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_VIEW)
	async getBoxLabelById(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.getBoxLabelById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import box/labels from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.BOX_LABELS_IMPORT)
	async uploadBoxLabels(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadBoxLabels(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new box/label' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_CREATE)
	async createBoxLabel(@Body() dto: CreateBoxLabelDto) {
		return this.service.createBoxLabel(dto);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a box/label' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_UPDATE)
	async updateBoxLabel(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateBoxLabelDto
	) {
		return this.service.updateBoxLabel(id, dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle box/label active status' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_UPDATE)
	async toggleBoxLabelActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.toggleActive(id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a box/label' })
	@RequirePermissions(PERMISSIONS.BOX_LABELS_DELETE)
	async deleteBoxLabel(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.deleteBoxLabel(id);
	}
}
