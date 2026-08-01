import { randomUUID } from 'node:crypto';
import {
	Injectable,
	InternalServerErrorException,
	NotFoundException,
} from '@nestjs/common';
import type { DocumentCategory } from '@repo/db';
import { AttachmentsService } from 'src/attachments/services/attachments.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateDocumentDto,
	UpdateDocumentDto,
} from '../dto/create-document.dto';

@Injectable()
export class DocumentsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly attachments: AttachmentsService
	) {}

	private readonly includeRelations = {
		documentType: { select: { id: true, name: true } },
		supplier: { select: { id: true, name: true } },
		uploadedByUser: { select: { id: true, name: true } },
		attachments: true,
	};

	private getReferenceField(category: DocumentCategory): string {
		switch (category) {
			case 'REQUEST':
				return 'requisitionId';
			case 'FREIGHT_REQUEST':
				return 'freightRequestId';
			case 'DAILY_CONTRACT':
				return 'dailyContractId';
			default:
				throw new NotFoundException(`Unsupported category: ${category}`);
		}
	}

	async getDocuments(
		category: DocumentCategory,
		referenceId: string,
		page = 1,
		limit = 10
	) {
		const field = this.getReferenceField(category);
		const where = { category, [field]: referenceId };
		const skip = (page - 1) * limit;

		const [data, totalCount] = await Promise.all([
			this.prisma.documents.findMany({
				where,
				include: this.includeRelations,
				orderBy: { createdAt: 'desc' },
				skip,
				take: limit,
			}),
			this.prisma.documents.count({ where }),
		]);

		return { data, totalCount, page, limit };
	}

	async createDocument(
		dto: CreateDocumentDto,
		files: Express.Multer.File[],
		userId?: string
	) {
		const field = this.getReferenceField(dto.category as DocumentCategory);
		const docId = randomUUID();
		const folder = `documents/${dto.category.toLowerCase()}/${dto.referenceId}`;

		let uploadedFiles: {
			key: string;
			url: string;
			name: string;
			type: string;
		}[] = [];

		try {
			if (files.length > 0) {
				uploadedFiles = await this.attachments.uploadFilesToS3(folder, files);
			}

			await this.prisma.documents.create({
				data: {
					id: docId,
					category: dto.category as DocumentCategory,
					[field]: dto.referenceId,
					documentTypeId: dto.documentTypeId,
					documentNumber: dto.documentNumber ?? null,
					supplierId: dto.supplierId ?? null,
					uploadedByUserId: userId ?? null,
					issuedAt: dto.issuedAt ? new Date(dto.issuedAt) : null,
					notes: dto.notes ?? null,
					attachments: {
						create: uploadedFiles.map((f) => ({
							type: f.type,
							url: f.url,
							key: f.key,
							name: f.name,
						})),
					},
				},
			});

			return { message: 'Document created successfully' };
		} catch (err) {
			console.error('Document creation error:', err);
			await this.attachments.deleteFilesByKeys(uploadedFiles.map((f) => f.key));
			throw new InternalServerErrorException('Failed to create document');
		}
	}

	async updateDocument(
		id: string,
		dto: UpdateDocumentDto,
		files?: Express.Multer.File[],
		removeAttachmentIds?: string[]
	) {
		const existing = await this.prisma.documents.findUnique({
			where: { id },
			include: { attachments: { select: { id: true, key: true } } },
		});

		if (!existing) {
			throw new NotFoundException('Document not found');
		}

		if (removeAttachmentIds && removeAttachmentIds.length > 0) {
			const toRemove = existing.attachments.filter((a) =>
				removeAttachmentIds.includes(a.id)
			);
			await this.attachments.deleteFilesByKeys(toRemove.map((a) => a.key));
			await this.prisma.documentAttachment.deleteMany({
				where: { id: { in: removeAttachmentIds }, documentId: id },
			});
		}

		if (files && files.length > 0) {
			const refField = this.getReferenceField(existing.category);
			const refId = (existing as Record<string, unknown>)[refField] as string;
			const folder = `documents/${existing.category.toLowerCase()}/${refId}`;
			const uploaded = await this.attachments.uploadFilesToS3(folder, files);
			await this.prisma.$transaction(
				uploaded.map((f) =>
					this.prisma.documentAttachment.create({
						data: {
							documentId: id,
							type: f.type,
							url: f.url,
							key: f.key,
							name: f.name,
						},
					})
				)
			);
		}

		await this.prisma.documents.update({
			where: { id },
			data: {
				documentTypeId: dto.documentTypeId,
				documentNumber: dto.documentNumber,
				supplierId: dto.supplierId,
				issuedAt: dto.issuedAt
					? new Date(dto.issuedAt)
					: (dto.issuedAt as null | undefined),
				notes: dto.notes,
			},
		});

		return { message: 'Document updated successfully' };
	}

	async deleteDocument(id: string) {
		const existing = await this.prisma.documents.findUnique({
			where: { id },
			include: { attachments: { select: { id: true, key: true } } },
		});

		if (!existing) {
			throw new NotFoundException('Document not found');
		}

		await this.attachments.deleteFilesByKeys(
			existing.attachments.map((a) => a.key)
		);
		await this.prisma.documents.delete({ where: { id } });

		return { message: 'Document deleted' };
	}
}
