import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateDocumentTypeDto } from '../dto/create-document-type.dto';
import type { DocumentTypesQueryDto } from '../dto/document-types-query.dto';

@Injectable()
export class DocumentTypesService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.documentType.count(),
			this.prisma.documentType.count({ where: { isActive: true } }),
			this.prisma.documentType.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getAllDocumentTypes() {
		return this.prisma.documentType.findMany({
			orderBy: { name: 'asc' },
		});
	}

	async getDocumentTypeById(id: string) {
		const documentType = await this.prisma.documentType.findUnique({
			where: { id },
		});
		if (!documentType) {
			throw new NotFoundException(`Document type with id '${id}' not found`);
		}
		return documentType;
	}

	async getDocumentTypes(query: DocumentTypesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.DocumentTypeWhereInput = {};
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{
					description: {
						contains: query.search,
						mode: 'insensitive',
					},
				},
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.documentType.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { name: 'asc' },
			}),
			this.prisma.documentType.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createDocumentType(dto: CreateDocumentTypeDto) {
		try {
			await this.prisma.documentType.create({
				data: {
					name: dto.name,
					description: dto.description,
					isActive: dto.isActive ?? true,
				},
			});
			return { message: 'Document type created successfully' };
		} catch (error: unknown) {
			if (
				error &&
				typeof error === 'object' &&
				'code' in error &&
				error.code === 'P2002'
			) {
				throw new BadRequestException(
					`Document type with name '${dto.name}' already exists`
				);
			}
			throw error;
		}
	}

	async updateDocumentType(id: string, dto: Partial<CreateDocumentTypeDto>) {
		const existing = await this.prisma.documentType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Document type with id '${id}' not found`);
		}

		const data: Prisma.DocumentTypeUpdateInput = {};
		if (dto.name !== undefined) data.name = dto.name;
		if (dto.description !== undefined) data.description = dto.description;
		if (dto.isActive !== undefined) data.isActive = dto.isActive;

		await this.prisma.documentType.update({ where: { id }, data });
		return { message: 'Document type updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.documentType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Document type with id '${id}' not found`);
		}

		await this.prisma.documentType.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Document type ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deleteDocumentType(id: string) {
		const existing = await this.prisma.documentType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Document type with id '${id}' not found`);
		}

		await this.prisma.documentType.delete({ where: { id } });
		return { message: 'Document type deleted successfully' };
	}
}
