import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	InternalServerErrorException,
	NotFoundException,
} from '@nestjs/common';
import { PERMISSIONS } from '@repo/constants';
import { Prisma, type RequisitionAttachment } from '@repo/db';
import { S3Service } from 'src/aws/services/s3.service';
import { getUserWithEffectivePermissions } from 'src/common/permissions/resolve-effective-permissions';
import { decodeOriginalFilename } from 'src/common/utils/decode-filename.util';
import { PrismaService } from 'src/prisma/prisma.service';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AttachmentsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly s3: S3Service
	) {}

	private static readonly MAX_FILES_PER_ITEM = 5;

	async uploadRequisitionAttachments(params: {
		requisitionId: string;
		files: Express.Multer.File[];
		itemIds: (string | null)[];
	}) {
		const { requisitionId, files, itemIds } = params;

		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { id: true },
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		// Check per-item file count limits
		const newCountsByItem = new Map<string | null, number>();
		for (const itemId of itemIds) {
			newCountsByItem.set(itemId, (newCountsByItem.get(itemId) ?? 0) + 1);
		}

		for (const [itemId, newCount] of newCountsByItem) {
			const existingCount = await this.prisma.requisitionAttachment.count({
				where: { requisitionId, itemId },
			});
			if (existingCount + newCount > AttachmentsService.MAX_FILES_PER_ITEM) {
				throw new BadRequestException(
					`Max ${AttachmentsService.MAX_FILES_PER_ITEM} files per item. ${itemId ? `Item ${itemId}` : 'Requisition level'} already has ${existingCount}.`
				);
			}
		}

		const results: RequisitionAttachment[] = [];

		for (let i = 0; i < files.length; i++) {
			const file = files[i];
			const itemId = itemIds[i] ?? null;
			const ext = file.originalname.split('.').pop() ?? '';
			const fileName = `${uuid()}.${ext}`;
			const folder = itemId
				? `requisitions/${requisitionId}/items/${itemId}`
				: `requisitions/${requisitionId}`;

			const { key, url } = await this.s3.uploadFile(file, folder, fileName);

			const attachment = await this.prisma.requisitionAttachment.create({
				data: {
					requisitionId,
					itemId,
					type: file.mimetype,
					url,
					key,
					name: decodeOriginalFilename(file.originalname),
				},
			});

			results.push(attachment);
		}

		return results;
	}

	async uploadOrganisationDocument(params: {
		organisationId: string;
		field: 'headerUrl' | 'footerUrl' | 'stampUrl';
		file: Express.Multer.File;
	}) {
		const { organisationId, field, file } = params;

		const org = await this.prisma.organisation.findUnique({
			where: { id: organisationId },
			select: { id: true, [field]: true },
		});

		if (!org) {
			throw new NotFoundException('Organisation not found');
		}

		const oldUrl = (org as Record<string, unknown>)[field] as string | null;

		const ext = file.originalname.split('.').pop() ?? '';
		const fileName = `${uuid()}.${ext}`;
		const { url, key: newKey } = await this.s3.uploadFile(
			file,
			`organisations/${organisationId}`,
			fileName
		);

		try {
			await this.prisma.organisation.update({
				where: { id: organisationId },
				data: { [field]: url },
			});
		} catch (error) {
			await this.s3.deleteFile(newKey).catch(() => {});
			throw error;
		}

		// Delete old file only after successful upload + DB save
		if (oldUrl) {
			const oldKey = this.extractKeyFromUrl(oldUrl);
			if (oldKey) {
				await this.s3.deleteFile(oldKey).catch(() => {});
			}
		}

		return { url };
	}

	async deleteOrganisationDocument(params: {
		organisationId: string;
		field: 'headerUrl' | 'footerUrl' | 'stampUrl';
	}) {
		const { organisationId, field } = params;

		const org = await this.prisma.organisation.findUnique({
			where: { id: organisationId },
			select: { [field]: true },
		});

		if (!org) {
			throw new NotFoundException('Organisation not found');
		}

		const url = (org as Record<string, unknown>)[field] as string | null;
		if (url) {
			const key = this.extractKeyFromUrl(url);
			if (key) {
				await this.s3.deleteFile(key);
			}
		}

		await this.prisma.organisation.update({
			where: { id: organisationId },
			data: { [field]: null },
		});

		return { message: 'Document removed' };
	}

	private extractKeyFromUrl(url: string): string | null {
		try {
			const u = new URL(url);
			return u.pathname.startsWith('/') ? u.pathname.slice(1) : u.pathname;
		} catch {
			return null;
		}
	}

	async deleteRequisitionAttachments(params: {
		requisitionId: string;
		documentIds: string[];
	}) {
		const { requisitionId, documentIds } = params;

		const attachments = await this.prisma.requisitionAttachment.findMany({
			where: {
				id: { in: documentIds },
				requisitionId,
			},
			select: { id: true, key: true },
		});

		if (attachments.length !== documentIds.length) {
			const foundIds = new Set(attachments.map((a) => a.id));
			const missing = documentIds.filter((id) => !foundIds.has(id));
			throw new BadRequestException(
				`Documents not found for this requisition: ${missing.join(', ')}`
			);
		}

		// Delete from S3
		await Promise.all(attachments.map((a) => this.s3.deleteFile(a.key)));

		// Delete from DB
		await this.prisma.requisitionAttachment.deleteMany({
			where: {
				id: { in: documentIds },
				requisitionId,
			},
		});

		return { message: `${documentIds.length} document(s) deleted` };
	}

	async uploadFile(
		file: Express.Multer.File,
		folder: string
	): Promise<{ url: string; key: string; meta: Record<string, unknown> }> {
		const ext = file.originalname.split('.').pop() ?? '';
		const fileName = `${uuid()}.${ext}`;
		const { url, key } = await this.s3.uploadFile(file, folder, fileName);
		return {
			url,
			key,
			meta: {
				name: decodeOriginalFilename(file.originalname),
				type: file.mimetype,
				size: file.size,
			},
		};
	}

	async deleteFileByUrl(url: string): Promise<void> {
		const key = this.extractKeyFromUrl(url);
		if (key) {
			await this.s3.deleteFile(key).catch(() => {});
		}
	}

	async deleteFileByKey(key: string): Promise<void> {
		await this.s3.deleteFile(key).catch(() => {});
	}

	async deleteFilesByKeys(keys: string[]): Promise<void> {
		await Promise.allSettled(keys.map((key) => this.s3.deleteFile(key)));
	}

	async uploadImportDocumentAttachments(params: {
		documentId: string;
		folder: string;
		files: Express.Multer.File[];
	}) {
		const { documentId, folder, files } = params;

		const doc = await this.prisma.importDocument.findUnique({
			where: { id: documentId },
			select: { id: true },
		});

		if (!doc) {
			throw new NotFoundException(`Document with id '${documentId}' not found`);
		}

		const uploadedKeys: string[] = [];
		const uploads: { key: string; url: string; file: Express.Multer.File }[] =
			[];

		try {
			for (const file of files) {
				const ext = file.originalname.split('.').pop() ?? '';
				const fileName = `${uuid()}.${ext}`;
				const { key, url } = await this.s3.uploadFile(file, folder, fileName);
				uploadedKeys.push(key);
				uploads.push({ key, url, file });
			}

			return await this.prisma.$transaction(
				uploads.map(({ key, url, file }) =>
					this.prisma.importDocumentAttachment.create({
						data: {
							documentId,
							type: file.mimetype,
							url,
							key,
							name: decodeOriginalFilename(file.originalname),
						},
					})
				)
			);
		} catch (err) {
			console.error('Import document attachment upload error:', err);
			await Promise.allSettled(
				uploadedKeys.map((key) => this.s3.deleteFile(key))
			);
			throw new InternalServerErrorException('Failed to upload attachment(s)');
		}
	}

	async uploadFilesToS3(
		folder: string,
		files: Express.Multer.File[]
	): Promise<{ key: string; url: string; name: string; type: string }[]> {
		const results: { key: string; url: string; name: string; type: string }[] =
			[];

		for (const file of files) {
			const ext = file.originalname.split('.').pop() ?? '';
			const fileName = `${uuid()}.${ext}`;
			const { key, url } = await this.s3.uploadFile(file, folder, fileName);
			results.push({
				key,
				url,
				name: decodeOriginalFilename(file.originalname),
				type: file.mimetype,
			});
		}

		return results;
	}

	async deleteImportDocumentAttachments(params: {
		documentId: string;
		attachmentIds: string[];
	}) {
		const { documentId, attachmentIds } = params;

		const attachments = await this.prisma.importDocumentAttachment.findMany({
			where: { id: { in: attachmentIds }, documentId },
			select: { id: true, key: true },
		});

		if (attachments.length !== attachmentIds.length) {
			const foundIds = new Set(attachments.map((a) => a.id));
			const missing = attachmentIds.filter((id) => !foundIds.has(id));
			throw new BadRequestException(
				`Attachments not found: ${missing.join(', ')}`
			);
		}

		await Promise.all(attachments.map((a) => this.s3.deleteFile(a.key)));

		await this.prisma.importDocumentAttachment.deleteMany({
			where: { id: { in: attachmentIds }, documentId },
		});

		return { message: `${attachmentIds.length} attachment(s) deleted` };
	}

	// Attaching/removing a payment receipt is restricted to the same persona
	// who confirms a payment was actually paid - Accounts, or anyone holding
	// PERMISSIONS.ALL (Purchase Head) - not the Handler, who only logs the
	// expected schedule. @RequirePermissions(BILLING_UPDATE) at the controller
	// only confirms the actor can edit invoices generally; this is the actual
	// authorization for this specific action.
	private async assertCanManagePaymentAttachment(actorId: string) {
		const { permissions } = await getUserWithEffectivePermissions(
			this.prisma,
			actorId
		);
		const isAccountsPersona =
			permissions.has(PERMISSIONS.ALL.value) ||
			permissions.has(PERMISSIONS.BILLING_ACCOUNTS_CLOSE.value);

		if (!isAccountsPersona) {
			throw new ForbiddenException(
				'Only Accounts or Purchase Head can manage payment attachments.'
			);
		}
	}

	async uploadSupplierInvoicePaymentAttachment(params: {
		paymentId: string;
		file: Express.Multer.File;
		actorId: string;
	}) {
		const { paymentId, file, actorId } = params;
		await this.assertCanManagePaymentAttachment(actorId);

		const payment = await this.prisma.supplierInvoicePayment.findUnique({
			where: { id: paymentId },
			select: { id: true, attachmentUrl: true },
		});

		if (!payment) {
			throw new NotFoundException('Payment not found');
		}

		const { url, meta } = await this.uploadFile(
			file,
			`supplier-invoice-payments/${paymentId}`
		);

		try {
			await this.prisma.supplierInvoicePayment.update({
				where: { id: paymentId },
				data: {
					attachmentUrl: url,
					attachmentMeta: meta as Prisma.InputJsonValue,
				},
			});
		} catch (error) {
			await this.deleteFileByUrl(url);
			throw error;
		}

		// Replace, not accumulate - a payment only ever has one attachment, so
		// the previous file is deleted only after the new one is safely saved.
		if (payment.attachmentUrl) {
			await this.deleteFileByUrl(payment.attachmentUrl);
		}

		return { url, meta };
	}

	async deleteSupplierInvoicePaymentAttachment(params: {
		paymentId: string;
		actorId: string;
	}) {
		const { paymentId, actorId } = params;
		await this.assertCanManagePaymentAttachment(actorId);

		const payment = await this.prisma.supplierInvoicePayment.findUnique({
			where: { id: paymentId },
			select: { attachmentUrl: true },
		});

		if (!payment) {
			throw new NotFoundException('Payment not found');
		}

		if (payment.attachmentUrl) {
			await this.deleteFileByUrl(payment.attachmentUrl);
		}

		await this.prisma.supplierInvoicePayment.update({
			where: { id: paymentId },
			data: { attachmentUrl: null, attachmentMeta: Prisma.DbNull },
		});

		return { message: 'Attachment removed' };
	}
}
