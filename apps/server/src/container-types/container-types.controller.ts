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
import { ContainerTypesQueryDto } from './dto/container-types-query.dto';
import {
	CreateContainerTypeDto,
	UpdateContainerTypeDto,
} from './dto/create-container-type.dto';
import { ContainerTypesService } from './services/container-types.service';
import { ContainerTypesExportService } from './services/container-types-export.service';
import { ContainerTypesImportService } from './services/container-types-import.service';

@ApiTags('Container Types')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('container-types')
export class ContainerTypesController {
	constructor(
		private readonly containerTypesService: ContainerTypesService,
		private readonly exportService: ContainerTypesExportService,
		private readonly importService: ContainerTypesImportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get container type stats' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_VIEW)
	async getStats() {
		return this.containerTypesService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all container types' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllContainerTypes() {
		return this.containerTypesService.getAllContainerTypes();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export container types as Excel' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_EXPORT)
	async exportContainerTypes(
		@Query() query: ContainerTypesQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportContainerTypes(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get container types with pagination' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_VIEW)
	async getContainerTypes(@Query() query: ContainerTypesQueryDto) {
		return this.containerTypesService.getContainerTypes(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a container type by ID' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_VIEW)
	async getContainerTypeById(@Param('id', ParseUUIDPipe) id: string) {
		return this.containerTypesService.getContainerTypeById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import container types from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_IMPORT)
	async uploadContainerTypes(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return this.importService.upload(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a container type' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_CREATE)
	async createContainerType(@Body() dto: CreateContainerTypeDto) {
		return this.containerTypesService.createContainerType(dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle container type active status' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.containerTypesService.toggleActive(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a container type' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_UPDATE)
	async updateContainerType(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateContainerTypeDto
	) {
		return this.containerTypesService.updateContainerType(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a container type' })
	@RequirePermissions(PERMISSIONS.CONTAINER_TYPES_DELETE)
	async deleteContainerType(@Param('id', ParseUUIDPipe) id: string) {
		return this.containerTypesService.deleteContainerType(id);
	}
}
