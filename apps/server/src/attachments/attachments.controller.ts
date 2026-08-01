import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Param,
	ParseUUIDPipe,
	Post,
	UploadedFile,
	UploadedFiles,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { DeleteRequisitionAttachmentsDto } from './dto/requisition-attachment.dto';
import { AttachmentsService } from './services/attachments.service';

@Controller('attachments')
@ApiTags('Attachments')
@ApiCookieAuth()
@UseGuards(PermissionsGuard)
export class AttachmentsController {
	constructor(private readonly attachmentsService: AttachmentsService) {}

	@Post('requisition/:requisitionId')
	@ApiOperation({ summary: 'Upload requisition attachments' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	@UseInterceptors(FilesInterceptor('files', 10))
	@ApiConsumes('multipart/form-data')
	async uploadRequisitionAttachments(
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string,
		@UploadedFiles() files: Express.Multer.File[],
		@Body('itemIds') itemIdsRaw?: string
	) {
		if (!files || files.length === 0) {
			throw new BadRequestException('No files uploaded');
		}

		const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
		for (const file of files) {
			if (file.size > MAX_FILE_SIZE) {
				throw new BadRequestException(
					`File "${file.originalname}" exceeds the 10MB size limit`
				);
			}
		}

		// itemIds is sent as a JSON string in multipart form data
		// Each entry maps to the file at the same index: null = requisition-level, UUID = item-level
		let itemIds: (string | null)[] = [];
		if (itemIdsRaw) {
			try {
				itemIds = JSON.parse(itemIdsRaw);
			} catch {
				throw new BadRequestException('itemIds must be a valid JSON array');
			}

			if (!Array.isArray(itemIds)) {
				throw new BadRequestException('itemIds must be an array');
			}

			if (itemIds.length !== files.length) {
				throw new BadRequestException(
					'itemIds length must match the number of uploaded files'
				);
			}
		}

		return this.attachmentsService.uploadRequisitionAttachments({
			requisitionId,
			files,
			itemIds,
		});
	}

	@Delete('requisition/:requisitionId')
	@ApiOperation({ summary: 'Delete requisition attachments' })
	@RequirePermissions(PERMISSIONS.REQUESTS_EDIT)
	async deleteRequisitionAttachments(
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string,
		@Body() dto: DeleteRequisitionAttachmentsDto
	) {
		return this.attachmentsService.deleteRequisitionAttachments({
			requisitionId,
			documentIds: dto.documentIds,
		});
	}

	@Post('organisation/:organisationId/:field')
	@ApiOperation({
		summary: 'Upload organisation document (header/footer/stamp)',
	})
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	async uploadOrganisationDocument(
		@Param('organisationId', ParseUUIDPipe) organisationId: string,
		@Param('field') field: string,
		@UploadedFile() file: Express.Multer.File
	) {
		const allowedFields = ['headerUrl', 'footerUrl', 'stampUrl'] as const;
		if (!allowedFields.includes(field as (typeof allowedFields)[number])) {
			throw new BadRequestException(
				`Invalid field "${field}". Must be one of: ${allowedFields.join(', ')}`
			);
		}

		if (!file) {
			throw new BadRequestException('No file uploaded');
		}

		return this.attachmentsService.uploadOrganisationDocument({
			organisationId,
			field: field as (typeof allowedFields)[number],
			file,
		});
	}

	@Delete('organisation/:organisationId/:field')
	@ApiOperation({
		summary: 'Remove organisation document (header/footer/stamp)',
	})
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	async deleteOrganisationDocument(
		@Param('organisationId', ParseUUIDPipe) organisationId: string,
		@Param('field') field: string
	) {
		const allowedFields = ['headerUrl', 'footerUrl', 'stampUrl'] as const;
		if (!allowedFields.includes(field as (typeof allowedFields)[number])) {
			throw new BadRequestException(
				`Invalid field "${field}". Must be one of: ${allowedFields.join(', ')}`
			);
		}

		return this.attachmentsService.deleteOrganisationDocument({
			organisationId,
			field: field as (typeof allowedFields)[number],
		});
	}

	@Post('permit/:permitId')
	@ApiOperation({ summary: 'Upload permit attachment' })
	@RequirePermissions(PERMISSIONS.PERMITS_UPDATE)
	@UseInterceptors(FilesInterceptor('files', 5))
	@ApiConsumes('multipart/form-data')
	async uploadPermitAttachments(
		@Param('permitId', ParseUUIDPipe) permitId: string,
		@UploadedFiles() files: Express.Multer.File[]
	) {
		if (!files || files.length === 0) {
			throw new BadRequestException('No files uploaded');
		}
		return this.attachmentsService.uploadImportDocumentAttachments({
			documentId: permitId,
			folder: `permits/${permitId}`,
			files,
		});
	}

	@Delete('permit/:permitId')
	@ApiOperation({ summary: 'Delete permit attachments' })
	@RequirePermissions(PERMISSIONS.PERMITS_UPDATE)
	async deletePermitAttachments(
		@Param('permitId', ParseUUIDPipe) permitId: string,
		@Body('attachmentIds') attachmentIds: string[]
	) {
		return this.attachmentsService.deleteImportDocumentAttachments({
			documentId: permitId,
			attachmentIds,
		});
	}

	@Post('exemption/:exemptionId')
	@ApiOperation({ summary: 'Upload exemption attachment' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_UPDATE)
	@UseInterceptors(FilesInterceptor('files', 5))
	@ApiConsumes('multipart/form-data')
	async uploadExemptionAttachments(
		@Param('exemptionId', ParseUUIDPipe) exemptionId: string,
		@UploadedFiles() files: Express.Multer.File[]
	) {
		if (!files || files.length === 0) {
			throw new BadRequestException('No files uploaded');
		}
		return this.attachmentsService.uploadImportDocumentAttachments({
			documentId: exemptionId,
			folder: `exemptions/${exemptionId}`,
			files,
		});
	}

	@Delete('exemption/:exemptionId')
	@ApiOperation({ summary: 'Delete exemption attachments' })
	@RequirePermissions(PERMISSIONS.EXEMPTIONS_UPDATE)
	async deleteExemptionAttachments(
		@Param('exemptionId', ParseUUIDPipe) exemptionId: string,
		@Body('attachmentIds') attachmentIds: string[]
	) {
		return this.attachmentsService.deleteImportDocumentAttachments({
			documentId: exemptionId,
			attachmentIds,
		});
	}

	@Post('supplier-invoice-payment/:paymentId')
	@ApiOperation({ summary: 'Upload a supplier invoice payment attachment' })
	@RequirePermissions(PERMISSIONS.BILLING_UPDATE)
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	async uploadSupplierInvoicePaymentAttachment(
		@Session() session: UserSession,
		@Param('paymentId', ParseUUIDPipe) paymentId: string,
		@UploadedFile() file: Express.Multer.File
	) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}

		const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
		if (file.size > MAX_FILE_SIZE) {
			throw new BadRequestException('File exceeds the 10MB size limit');
		}

		return this.attachmentsService.uploadSupplierInvoicePaymentAttachment({
			paymentId,
			file,
			actorId: session.user.id,
		});
	}

	@Delete('supplier-invoice-payment/:paymentId')
	@ApiOperation({ summary: 'Delete a supplier invoice payment attachment' })
	@RequirePermissions(PERMISSIONS.BILLING_UPDATE)
	async deleteSupplierInvoicePaymentAttachment(
		@Session() session: UserSession,
		@Param('paymentId', ParseUUIDPipe) paymentId: string
	) {
		return this.attachmentsService.deleteSupplierInvoicePaymentAttachment({
			paymentId,
			actorId: session.user.id,
		});
	}
}
