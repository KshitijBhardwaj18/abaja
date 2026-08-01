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
	CreateImportDocumentDto,
	UpdateImportDocumentDto,
} from './dto/create-import-document.dto';
import { ImportDocumentsQueryDto } from './dto/import-documents-query.dto';
import { ImportDocumentsService } from './services/import-documents.service';
import { ImportDocumentsExportService } from './services/import-documents-export.service';
import { ImportDocumentsImportService } from './services/import-documents-import.service';

@ApiTags('Import Documents')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('import-documents')
export class ImportDocumentsController {
	constructor(
		private readonly service: ImportDocumentsService,
		private readonly importService: ImportDocumentsImportService,
		private readonly exportService: ImportDocumentsExportService
	) {}

	@Get('all')
	@ApiOperation({ summary: 'Get all permits and exemptions (no pagination)' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllDocuments() {
		return this.service.getAllDocuments();
	}

	// ─── PERMITS ────────────────────────────────────────────────────────────────

	@Get('permits/stats')
	@ApiOperation({ summary: 'Get permit stats' })
	@RequirePermissions(PERMISSIONS.PERMITS_VIEW)
	async getPermitStats() {
		return this.service.getStats('PERMIT');
	}

	@Get('permits/export')
	@ApiOperation({ summary: 'Export permits as Excel' })
	@RequirePermissions(PERMISSIONS.PERMITS_EXPORT)
	async exportPermits(
		@Query() query: ImportDocumentsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } = await this.exportService.exportDocuments(
			'PERMIT',
			query
		);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get('permits')
	@ApiOperation({ summary: 'Get permits with pagination and filters' })
	@RequirePermissions(PERMISSIONS.PERMITS_VIEW)
	async getPermits(@Query() query: ImportDocumentsQueryDto) {
		return this.service.getDocuments('PERMIT', query);
	}

	@Get('permits/:id')
	@ApiOperation({ summary: 'Get a permit by id' })
	@RequirePermissions(PERMISSIONS.PERMITS_VIEW)
	async getPermitById(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.getDocumentById(id);
	}

	@Post('permits/upload')
	@ApiOperation({ summary: 'Import permits from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.PERMITS_IMPORT)
	async uploadPermits(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadPermits(file);
	}

	@Post('permits')
	@ApiOperation({ summary: 'Create a new permit' })
	@RequirePermissions(PERMISSIONS.PERMITS_CREATE)
	async createPermit(@Body() dto: CreateImportDocumentDto) {
		return this.service.createDocument('PERMIT', dto);
	}

	@Patch('permits/:id')
	@ApiOperation({ summary: 'Update a permit' })
	@RequirePermissions(PERMISSIONS.PERMITS_UPDATE)
	async updatePermit(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateImportDocumentDto
	) {
		return this.service.updateDocument(id, 'PERMIT', dto);
	}

	@Delete('permits/:id')
	@ApiOperation({ summary: 'Delete a permit' })
	@RequirePermissions(PERMISSIONS.PERMITS_DELETE)
	async deletePermit(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.deleteDocument(id);
	}

	// ─── EXEMPTIONS ─────────────────────────────────────────────────────────────

	@Get('exemptions/stats')
	@ApiOperation({ summary: 'Get exemption stats' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_VIEW)
	async getExemptionStats() {
		return this.service.getStats('EXEMPTION');
	}

	@Get('exemptions/export')
	@ApiOperation({ summary: 'Export exemptions as Excel' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_EXPORT)
	async exportExemptions(
		@Query() query: ImportDocumentsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } = await this.exportService.exportDocuments(
			'EXEMPTION',
			query
		);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get('exemptions')
	@ApiOperation({ summary: 'Get exemptions with pagination and filters' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_VIEW)
	async getExemptions(@Query() query: ImportDocumentsQueryDto) {
		return this.service.getDocuments('EXEMPTION', query);
	}

	@Get('exemptions/:id')
	@ApiOperation({ summary: 'Get an exemption by id' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_VIEW)
	async getExemptionById(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.getDocumentById(id);
	}

	@Post('exemptions/upload')
	@ApiOperation({ summary: 'Import exemptions from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_IMPORT)
	async uploadExemptions(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadExemptions(file);
	}

	@Post('exemptions')
	@ApiOperation({ summary: 'Create a new exemption' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_CREATE)
	async createExemption(@Body() dto: CreateImportDocumentDto) {
		return this.service.createDocument('EXEMPTION', dto);
	}

	@Patch('exemptions/:id')
	@ApiOperation({ summary: 'Update an exemption' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_UPDATE)
	async updateExemption(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateImportDocumentDto
	) {
		return this.service.updateDocument(id, 'EXEMPTION', dto);
	}

	@Delete('exemptions/:id')
	@ApiOperation({ summary: 'Delete an exemption' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_DELETE)
	async deleteExemption(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.deleteDocument(id);
	}
}
