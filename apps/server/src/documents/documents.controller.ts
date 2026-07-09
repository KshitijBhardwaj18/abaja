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
	UploadedFiles,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { DocumentCategory } from '@repo/db';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import {
	CreateDocumentDto,
	UpdateDocumentDto,
} from './dto/create-document.dto';
import { DocumentsQueryDto } from './dto/documents-query.dto';
import { DocumentsService } from './services/documents.service';

const VALID_CATEGORIES = new Set(Object.values(DocumentCategory));

@ApiTags('Documents')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('documents')
export class DocumentsController {
	constructor(private readonly service: DocumentsService) {}

	@Get(':category/:referenceId')
	@ApiOperation({ summary: 'List documents by category and reference' })
	async getDocuments(
		@Param('category') category: string,
		@Param('referenceId', ParseUUIDPipe) referenceId: string,
		@Query() query: DocumentsQueryDto
	) {
		if (!VALID_CATEGORIES.has(category as DocumentCategory)) {
			throw new BadRequestException(
				`Invalid category. Must be one of: ${[...VALID_CATEGORIES].join(', ')}`
			);
		}
		return this.service.getDocuments(
			category as DocumentCategory,
			referenceId,
			query.page,
			query.limit
		);
	}

	@Post()
	@ApiOperation({ summary: 'Create a document with attachments' })
	@UseInterceptors(FilesInterceptor('files', 10))
	@ApiConsumes('multipart/form-data')
	async createDocument(
		@Body() dto: CreateDocumentDto,
		@Session() session: UserSession,
		@UploadedFiles() files: Express.Multer.File[]
	) {
		return this.service.createDocument(dto, files ?? [], session.user.id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a document' })
	@UseInterceptors(FilesInterceptor('files', 10))
	@ApiConsumes('multipart/form-data')
	async updateDocument(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateDocumentDto,
		@UploadedFiles() files: Express.Multer.File[],
		@Body('removeAttachmentIds') removeAttachmentIdsRaw?: string
	) {
		let removeAttachmentIds: string[] = [];
		if (removeAttachmentIdsRaw) {
			try {
				removeAttachmentIds = JSON.parse(removeAttachmentIdsRaw);
			} catch {
				throw new BadRequestException(
					'removeAttachmentIds must be a valid JSON array'
				);
			}
		}
		return this.service.updateDocument(
			id,
			dto,
			files?.length ? files : undefined,
			removeAttachmentIds.length ? removeAttachmentIds : undefined
		);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a document and its attachments' })
	async deleteDocument(@Param('id', ParseUUIDPipe) id: string) {
		return this.service.deleteDocument(id);
	}
}
