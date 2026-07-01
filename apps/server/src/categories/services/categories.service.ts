import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CategoriesQueryDto } from '../dto/categories-query.dto';
import type {
	CreateCategoryDto,
	UpdateCategoryDto,
} from '../dto/create-category.dto';

@Injectable()
export class CategoriesService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.category.count(),
			this.prisma.category.count({ where: { isActive: true } }),
			this.prisma.category.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getAllCategories() {
		return this.prisma.category.findMany({
			orderBy: { code: 'asc' },
		});
	}

	async getCategories(query: CategoriesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.CategoryWhereInput = {};
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ description: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.category.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { code: 'asc' },
			}),
			this.prisma.category.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createCategory(dto: CreateCategoryDto) {
		const existing = await this.prisma.category.findUnique({
			where: { code: dto.code },
		});

		if (existing) {
			throw new BadRequestException(
				`Category with code '${dto.code}' already exists`
			);
		}

		return this.prisma.category.create({ data: dto });
	}

	async updateCategory(id: string, dto: UpdateCategoryDto) {
		const existing = await this.prisma.category.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Category with id '${id}' not found`);
		}

		if (dto.code && dto.code !== existing.code) {
			const codeExists = await this.prisma.category.findUnique({
				where: { code: dto.code },
			});
			if (codeExists) {
				throw new BadRequestException(
					`Category with code '${dto.code}' already exists`
				);
			}
		}

		return this.prisma.category.update({
			where: { id },
			data: dto,
		});
	}

	async getCategoryById(id: string) {
		const category = await this.prisma.category.findUnique({
			where: { id },
		});
		if (!category) {
			throw new NotFoundException(`Category with id '${id}' not found`);
		}
		return category;
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.category.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Category with id '${id}' not found`);
		}

		await this.prisma.category.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Category ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async removeCategory(id: string) {
		const existing = await this.prisma.category.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Category with id '${id}' not found`);
		}

		await this.prisma.category.delete({ where: { id } });
		return { message: 'Category deleted successfully' };
	}
}
