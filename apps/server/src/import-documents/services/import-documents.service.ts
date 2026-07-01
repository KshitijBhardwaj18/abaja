import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { ImportDocument, ImportDocumentType, Prisma } from '@repo/db';
import { AttachmentsService } from 'src/attachments/services/attachments.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateImportDocumentDto,
	UpdateImportDocumentDto,
} from '../dto/create-import-document.dto';
import type { ImportDocumentsQueryDto } from '../dto/import-documents-query.dto';
import { deriveImportDocumentStatus } from '../import-documents.utils';

const IMPORT_DOCUMENT_INCLUDE = {
	organisation: { select: { id: true, name: true, code: true } },
	attachments: true,
} satisfies Prisma.ImportDocumentInclude;

@Injectable()
export class ImportDocumentsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly attachmentsService: AttachmentsService
	) {}

	private withResolvedStatus<T extends ImportDocument>(doc: T): T {
		const resolved = deriveImportDocumentStatus({
			isActive: doc.status !== 'INACTIVE',
			availableQty: doc.availableQty !== null ? Number(doc.availableQty) : null,
			expiryDate: doc.expiryDate,
			currentStatus: doc.status,
		});
		return { ...doc, status: resolved };
	}

	private buildWhere(
		type: ImportDocumentType,
		query: ImportDocumentsQueryDto
	): Prisma.ImportDocumentWhereInput {
		const where: Prisma.ImportDocumentWhereInput = { type };

		if (query.status) where.status = query.status;
		if (query.ids?.length) where.id = { in: query.ids };

		if (query.search) {
			const search = query.search;
			if (type === 'PERMIT') {
				where.OR = [
					{ hsCode: { contains: search, mode: 'insensitive' } },
					{ permitNumber: { contains: search, mode: 'insensitive' } },
					{ itemDescription: { contains: search, mode: 'insensitive' } },
					{ tradeName: { contains: search, mode: 'insensitive' } },
					{ organisation: { name: { contains: search, mode: 'insensitive' } } },
				];
			} else {
				where.OR = [
					{ hsCode: { contains: search, mode: 'insensitive' } },
					{ exemptionNumber: { contains: search, mode: 'insensitive' } },
					{ itemDescription: { contains: search, mode: 'insensitive' } },
					{ category: { contains: search, mode: 'insensitive' } },
					{ organisation: { name: { contains: search, mode: 'insensitive' } } },
				];
			}
		}

		return where;
	}

	async getAllDocuments() {
		const docs = await this.prisma.importDocument.findMany({
			include: IMPORT_DOCUMENT_INCLUDE,
			orderBy: { createdAt: 'desc' },
		});
		return docs.map((d) => this.withResolvedStatus(d));
	}

	async getStats(type: ImportDocumentType) {
		const [total, active, expired, usedUp] = await Promise.all([
			this.prisma.importDocument.count({ where: { type } }),
			this.prisma.importDocument.count({ where: { type, status: 'ACTIVE' } }),
			this.prisma.importDocument.count({ where: { type, status: 'EXPIRED' } }),
			this.prisma.importDocument.count({ where: { type, status: 'USED_UP' } }),
		]);
		return { total, activeCover: active, expired, usedUp };
	}

	async getDocuments(type: ImportDocumentType, query: ImportDocumentsQueryDto) {
		const page = Math.max(
			1,
			Number.isFinite(query.page) ? (query.page as number) : 1
		);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? (query.limit as number) : 10)
		);
		const skip = (page - 1) * pageSize;
		const where = this.buildWhere(type, query);

		const [data, totalCount] = await Promise.all([
			this.prisma.importDocument.findMany({
				where,
				include: IMPORT_DOCUMENT_INCLUDE,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.importDocument.count({ where }),
		]);

		return {
			data: data.map((d) => this.withResolvedStatus(d)),
			totalCount,
			page,
			limit: pageSize,
		};
	}

	async getDocumentById(id: string) {
		const doc = await this.prisma.importDocument.findUnique({
			where: { id },
			include: IMPORT_DOCUMENT_INCLUDE,
		});

		if (!doc) throw new NotFoundException(`Document with id '${id}' not found`);

		return this.withResolvedStatus(doc);
	}

	async createDocument(type: ImportDocumentType, dto: CreateImportDocumentDto) {
		if (type === 'PERMIT') {
			if (!dto.permitNumber)
				throw new BadRequestException('Permit number is required');
			if (!dto.tradeName)
				throw new BadRequestException('Trade name is required');
			if (!dto.manufacturer)
				throw new BadRequestException('Manufacturer is required');
			if (!dto.expiryDate)
				throw new BadRequestException('Expiry date is required');
			if (dto.originalQty == null)
				throw new BadRequestException('Original quantity is required');
			if (!dto.originalUom)
				throw new BadRequestException('Original UOM is required');
			if (dto.availableQty == null)
				throw new BadRequestException('Available quantity is required');
			if (!dto.availableUom)
				throw new BadRequestException('Available UOM is required');
		} else {
			if (!dto.category) throw new BadRequestException('Category is required');
		}

		const { expiryDate, isActive, ...rest } = dto;

		const parsedExpiryDate = expiryDate ? new Date(expiryDate) : undefined;
		if (parsedExpiryDate && Number.isNaN(parsedExpiryDate.getTime())) {
			throw new BadRequestException('Invalid expiry date');
		}

		const status = deriveImportDocumentStatus({
			isActive,
			availableQty: rest.availableQty ?? null,
			expiryDate: parsedExpiryDate,
		});

		const created = await this.prisma.importDocument.create({
			data: { ...rest, type, expiryDate: parsedExpiryDate, status },
		});

		const label = type === 'PERMIT' ? 'Permit' : 'Exemption';
		return { message: `${label} created successfully`, id: created.id };
	}

	async updateDocument(
		id: string,
		type: ImportDocumentType,
		dto: UpdateImportDocumentDto
	) {
		const existing = await this.prisma.importDocument.findUnique({
			where: { id },
		});
		if (!existing || existing.type !== type) {
			const label = type === 'PERMIT' ? 'Permit' : 'Exemption';
			throw new NotFoundException(`${label} with id '${id}' not found`);
		}

		const { expiryDate, isActive, ...rest } = dto;

		const resolvedExpiryDate = expiryDate
			? new Date(expiryDate)
			: existing.expiryDate;
		if (
			expiryDate &&
			resolvedExpiryDate &&
			Number.isNaN((resolvedExpiryDate as Date).getTime())
		) {
			throw new BadRequestException('Invalid expiry date');
		}

		const resolvedQty =
			rest.availableQty !== undefined
				? Number(rest.availableQty)
				: existing.availableQty !== null
					? Number(existing.availableQty)
					: null;
		const resolvedIsActive =
			isActive !== undefined ? isActive : existing.status !== 'INACTIVE';

		const newStatus = deriveImportDocumentStatus({
			isActive: resolvedIsActive,
			availableQty: resolvedQty,
			expiryDate: resolvedExpiryDate,
			currentStatus: existing.status,
		});

		await this.prisma.importDocument.update({
			where: { id },
			data: {
				...rest,
				expiryDate: expiryDate ? new Date(expiryDate) : undefined,
				status: newStatus,
			},
		});

		const label = type === 'PERMIT' ? 'Permit' : 'Exemption';
		return { message: `${label} updated successfully` };
	}

	async deleteDocument(id: string) {
		const existing = await this.prisma.importDocument.findUnique({
			where: { id },
			include: { attachments: { select: { id: true, key: true } } },
		});
		if (!existing)
			throw new NotFoundException(`Document with id '${id}' not found`);

		if (existing.attachments.length > 0) {
			await this.attachmentsService.deleteFilesByKeys(
				existing.attachments.map((a) => a.key)
			);
		}

		await this.prisma.importDocument.delete({ where: { id } });

		const label = existing.type === 'PERMIT' ? 'Permit' : 'Exemption';
		return { message: `${label} deleted successfully` };
	}
}
