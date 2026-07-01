import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { ContainerTypesQueryDto } from '../dto/container-types-query.dto';
import type {
	CreateContainerTypeDto,
	UpdateContainerTypeDto,
} from '../dto/create-container-type.dto';

@Injectable()
export class ContainerTypesService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.containerType.count(),
			this.prisma.containerType.count({ where: { isActive: true } }),
			this.prisma.containerType.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getAllContainerTypes() {
		return this.prisma.containerType.findMany({
			orderBy: { name: 'asc' },
		});
	}

	async getContainerTypeById(id: string) {
		const containerType = await this.prisma.containerType.findUnique({
			where: { id },
		});
		if (!containerType) {
			throw new NotFoundException(`Container type with id '${id}' not found`);
		}
		return containerType;
	}

	async getContainerTypes(query: ContainerTypesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.ContainerTypeWhereInput = {};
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
			this.prisma.containerType.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { name: 'asc' },
			}),
			this.prisma.containerType.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createContainerType(dto: CreateContainerTypeDto) {
		try {
			await this.prisma.containerType.create({
				data: {
					name: dto.name,
					description: dto.description,
					isActive: dto.isActive ?? true,
				},
			});
			return { message: 'Container type created successfully' };
		} catch (error: unknown) {
			if (
				error &&
				typeof error === 'object' &&
				'code' in error &&
				error.code === 'P2002'
			) {
				throw new BadRequestException(
					`Container type with name '${dto.name}' already exists`
				);
			}
			throw error;
		}
	}

	async updateContainerType(id: string, dto: UpdateContainerTypeDto) {
		const existing = await this.prisma.containerType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Container type with id '${id}' not found`);
		}

		const data: Prisma.ContainerTypeUpdateInput = {};
		if (dto.name !== undefined) data.name = dto.name;
		if (dto.description !== undefined) data.description = dto.description;
		if (dto.isActive !== undefined) data.isActive = dto.isActive;

		await this.prisma.containerType.update({ where: { id }, data });
		return { message: 'Container type updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.containerType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Container type with id '${id}' not found`);
		}

		await this.prisma.containerType.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Container type ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deleteContainerType(id: string) {
		const existing = await this.prisma.containerType.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Container type with id '${id}' not found`);
		}

		await this.prisma.containerType.delete({ where: { id } });
		return { message: 'Container type deleted successfully' };
	}
}
