import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CartonsQueryDto } from '../dto/cartons-query.dto';
import type {
	CreateCartonDto,
	UpdateCartonDto,
} from '../dto/create-carton.dto';

const CARTON_INCLUDE = {
	organisation: { select: { id: true, name: true, code: true } },
	category: { select: { id: true, name: true, code: true } },
} satisfies Prisma.CartonInclude;

@Injectable()
export class CartonsService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.carton.count(),
			this.prisma.carton.count({ where: { isActive: true } }),
			this.prisma.carton.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getCartons(query: CartonsQueryDto) {
		const page = Math.max(
			1,
			Number.isFinite(query.page) ? (query.page as number) : 1
		);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? (query.limit as number) : 10)
		);
		const skip = (page - 1) * pageSize;
		const where = this.buildWhere(query);

		const [data, totalCount] = await Promise.all([
			this.prisma.carton.findMany({
				where,
				include: CARTON_INCLUDE,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.carton.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getAllCartons() {
		return this.prisma.carton.findMany({
			include: CARTON_INCLUDE,
			orderBy: { createdAt: 'desc' },
		});
	}

	async getCartonById(id: string) {
		const carton = await this.prisma.carton.findUnique({
			where: { id },
			include: CARTON_INCLUDE,
		});
		if (!carton)
			throw new NotFoundException(`Carton with id '${id}' not found`);
		return carton;
	}

	async createCarton(dto: CreateCartonDto) {
		const existing = await this.prisma.carton.findUnique({
			where: { code: dto.code },
		});
		if (existing)
			throw new BadRequestException(
				`Carton with code '${dto.code}' already exists`
			);

		const created = await this.prisma.carton.create({
			data: dto,
		});

		return { message: 'Carton created successfully', id: created.id };
	}

	async updateCarton(id: string, dto: UpdateCartonDto) {
		const existing = await this.prisma.carton.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Carton with id '${id}' not found`);

		if (dto.code && dto.code !== existing.code) {
			const conflict = await this.prisma.carton.findUnique({
				where: { code: dto.code },
			});
			if (conflict)
				throw new BadRequestException(
					`Carton with code '${dto.code}' already exists`
				);
		}

		await this.prisma.carton.update({
			where: { id },
			data: dto,
		});

		return { message: 'Carton updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.carton.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Carton with id '${id}' not found`);

		await this.prisma.carton.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Carton ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deleteCarton(id: string) {
		const existing = await this.prisma.carton.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Carton with id '${id}' not found`);

		await this.prisma.carton.delete({ where: { id } });
		return { message: 'Carton deleted successfully' };
	}

	private buildWhere(query: CartonsQueryDto): Prisma.CartonWhereInput {
		const where: Prisma.CartonWhereInput = {};

		if (query.isActive !== undefined) where.isActive = query.isActive;
		if (query.ids?.length) where.id = { in: query.ids };

		if (query.search) {
			const s = query.search;
			where.OR = [
				{ code: { contains: s, mode: 'insensitive' } },
				{ name: { contains: s, mode: 'insensitive' } },
				{ boxType: { contains: s, mode: 'insensitive' } },
				{ organisation: { name: { contains: s, mode: 'insensitive' } } },
				{ category: { name: { contains: s, mode: 'insensitive' } } },
			];
		}

		return where;
	}
}
