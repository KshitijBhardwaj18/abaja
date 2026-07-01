import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { AirlinesQueryDto } from '../dto/airlines-query.dto';
import type {
	CreateAirlineDto,
	UpdateAirlineDto,
} from '../dto/create-airline.dto';

@Injectable()
export class AirlinesService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.airline.count(),
			this.prisma.airline.count({ where: { isActive: true } }),
			this.prisma.airline.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getAllAirlines() {
		return this.prisma.airline.findMany({
			orderBy: { code: 'asc' },
		});
	}

	async getAirlineById(id: string) {
		const airline = await this.prisma.airline.findUnique({ where: { id } });
		if (!airline) {
			throw new NotFoundException(`Airline with id '${id}' not found`);
		}
		return airline;
	}

	async getAirlines(query: AirlinesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.AirlineWhereInput = {};
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ country: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.airline.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { code: 'asc' },
			}),
			this.prisma.airline.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createAirline(dto: CreateAirlineDto) {
		try {
			await this.prisma.airline.create({
				data: {
					code: dto.code,
					name: dto.name,
					country: dto.country ?? null,
					isActive: dto.isActive ?? true,
				},
			});
			return { message: 'Airline created successfully' };
		} catch (error: unknown) {
			if (
				error &&
				typeof error === 'object' &&
				'code' in error &&
				error.code === 'P2002'
			) {
				throw new BadRequestException(
					`Airline with code '${dto.code}' already exists`
				);
			}
			throw error;
		}
	}

	async updateAirline(id: string, dto: UpdateAirlineDto) {
		const existing = await this.prisma.airline.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Airline with id '${id}' not found`);
		}

		const data: Prisma.AirlineUpdateInput = {};
		if (dto.code !== undefined) data.code = dto.code;
		if (dto.name !== undefined) data.name = dto.name;
		if (dto.country !== undefined) data.country = dto.country;
		if (dto.isActive !== undefined) data.isActive = dto.isActive;

		await this.prisma.airline.update({ where: { id }, data });
		return { message: 'Airline updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.airline.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Airline with id '${id}' not found`);
		}

		await this.prisma.airline.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Airline ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deleteAirline(id: string) {
		const existing = await this.prisma.airline.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Airline with id '${id}' not found`);
		}

		await this.prisma.airline.delete({ where: { id } });
		return { message: 'Airline deleted successfully' };
	}
}
