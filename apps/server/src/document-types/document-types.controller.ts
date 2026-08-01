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
	CreateDocumentTypeDto,
	UpdateDocumentTypeDto,
} from './dto/create-document-type.dto';
import { DocumentTypesQueryDto } from './dto/document-types-query.dto';
import { DocumentTypesService } from './services/document-types.service';
import { DocumentTypesExportService } from './services/document-types-export.service';
import { DocumentTypesImportService } from './services/document-types-import.service';

@ApiTags('Document Types')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('document-types')
export class DocumentTypesController {
	constructor(
		private readonly documentTypesService: DocumentTypesService,
		private readonly exportService: DocumentTypesExportService,
		private readonly importService: DocumentTypesImportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get document type stats' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_VIEW)
	async getStats() {
		return this.documentTypesService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all document types' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllDocumentTypes() {
		return this.documentTypesService.getAllDocumentTypes();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export document types as Excel' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_EXPORT)
	async exportDocumentTypes(
		@Query() query: DocumentTypesQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportDocumentTypes(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get document types with pagination' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_VIEW)
	async getDocumentTypes(@Query() query: DocumentTypesQueryDto) {
		return this.documentTypesService.getDocumentTypes(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a document type by ID' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_VIEW)
	async getDocumentTypeById(@Param('id', ParseUUIDPipe) id: string) {
		return this.documentTypesService.getDocumentTypeById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import document types from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_IMPORT)
	async uploadDocumentTypes(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return this.importService.upload(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a document type' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_CREATE)
	async createDocumentType(@Body() dto: CreateDocumentTypeDto) {
		return this.documentTypesService.createDocumentType(dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle document type active status' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.documentTypesService.toggleActive(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a document type' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_UPDATE)
	async updateDocumentType(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateDocumentTypeDto
	) {
		return this.documentTypesService.updateDocumentType(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a document type' })
	@RequirePermissions(PERMISSIONS.DOCUMENT_TYPES_DELETE)
	async deleteDocumentType(@Param('id', ParseUUIDPipe) id: string) {
		return this.documentTypesService.deleteDocumentType(id);
	}
}
