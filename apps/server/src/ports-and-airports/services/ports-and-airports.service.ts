import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreatePortAndAirportDto,
	UpdatePortAndAirportDto,
} from '../dto/create-port-and-airport.dto';
import type { PortsAndAirportsQueryDto } from '../dto/ports-and-airports-query.dto';

@Injectable()
export class PortsAndAirportsService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, airports, seaports] = await Promise.all([
			this.prisma.portAndAirport.count(),
			this.prisma.portAndAirport.count({ where: { type: 'AIRPORT' } }),
			this.prisma.portAndAirport.count({ where: { type: 'PORT' } }),
		]);
		return { total, airports, seaports };
	}

	async getById(id: string) {
		const item = await this.prisma.portAndAirport.findUnique({
			where: { id },
		});
		if (!item) {
			throw new NotFoundException(`Port/Airport with id '${id}' not found`);
		}
		return item;
	}

	async getAllPortsAndAirports() {
		return this.prisma.portAndAirport.findMany({
			orderBy: { code: 'asc' },
		});
	}

	async getPortsAndAirports(query: PortsAndAirportsQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.PortAndAirportWhereInput = {};
		if (query.type) {
			where.type = query.type;
		}
		if (query.country) {
			const countries = query.country
				.split(',')
				.map((c) => c.trim())
				.filter(Boolean);
			if (countries.length > 0) {
				where.country = { in: countries, mode: 'insensitive' };
			}
		}
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ city: { contains: query.search, mode: 'insensitive' } },
				{ country: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.portAndAirport.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { code: 'asc' },
			}),
			this.prisma.portAndAirport.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createPortAndAirport(dto: CreatePortAndAirportDto) {
		const existing = await this.prisma.portAndAirport.findUnique({
			where: { code: dto.code },
		});

		if (existing) {
			throw new BadRequestException(
				`Port/Airport with code '${dto.code}' already exists`
			);
		}

		return this.prisma.portAndAirport.create({ data: dto });
	}

	async updatePortAndAirport(id: string, dto: UpdatePortAndAirportDto) {
		const existing = await this.prisma.portAndAirport.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Port/Airport with id '${id}' not found`);
		}

		if (dto.code && dto.code !== existing.code) {
			const existingCode = await this.prisma.portAndAirport.findUnique({
				where: { code: dto.code },
			});
			if (existingCode) {
				throw new BadRequestException(
					`Port/Airport with code '${dto.code}' already exists`
				);
			}
		}

		return this.prisma.portAndAirport.update({
			where: { id },
			data: dto,
		});
	}

	async removePortAndAirport(id: string) {
		const existing = await this.prisma.portAndAirport.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Port/Airport with id '${id}' not found`);
		}

		await this.prisma.portAndAirport.delete({ where: { id } });
		return { message: 'Port/Airport deleted successfully' };
	}
}
