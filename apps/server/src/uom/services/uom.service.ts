import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { UomQueryDto } from '../dto/uom-query.dto';
import type { CreateUomDto, UpdateUomDto } from '../dto/update-uom.dto';

@Injectable()
export class UomService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, quantityUnits, packagingUnits, weightMeasurements] =
			await Promise.all([
				this.prisma.uom.count(),
				this.prisma.uom.count({
					where: { uomClassDesc: 'Quantity Units' },
				}),
				this.prisma.uom.count({
					where: { uomClassDesc: 'Packaging Units' },
				}),
				this.prisma.uom.count({
					where: { uomClassDesc: 'Weight Measurements' },
				}),
			]);
		return { total, quantityUnits, packagingUnits, weightMeasurements };
	}

	async getUoms() {
		return await this.prisma.uom.findMany({
			orderBy: { createdAt: 'desc' },
		});
	}

	async getPaginatedUoms(query: UomQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.UomWhereInput = {};
		if (query.search) {
			where.OR = [
				{ uom: { contains: query.search, mode: 'insensitive' } },
				{ uomDesc: { contains: query.search, mode: 'insensitive' } },
				{ uomClassDesc: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.uomClass) {
			where.uomClass = query.uomClass;
		}

		const [uoms, totalCount] = await Promise.all([
			this.prisma.uom.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.uom.count({ where }),
		]);

		return { data: uoms, totalCount, page, limit: pageSize };
	}

	async getUomById(id: string) {
		const uom = await this.prisma.uom.findUnique({
			where: { id },
		});
		if (!uom) {
			throw new NotFoundException(`UOM with id '${id}' not found`);
		}
		return uom;
	}

	async createUom(dto: CreateUomDto) {
		const existing = await this.prisma.uom.findUnique({
			where: { uom: dto.uom },
		});

		if (existing) {
			throw new BadRequestException(
				`UOM with code '${dto.uom}' already exists`
			);
		}

		return await this.prisma.uom.create({
			data: dto,
		});
	}

	async updateUom(id: string, dto: UpdateUomDto) {
		const existing = await this.prisma.uom.findUnique({ where: { id } });
		if (!existing) {
			throw new NotFoundException(`UOM with id '${id}' not found`);
		}

		return await this.prisma.uom.update({
			where: { id },
			data: dto,
		});
	}

	async deleteUom(id: string) {
		const existing = await this.prisma.uom.findUnique({ where: { id } });
		if (!existing) {
			throw new NotFoundException(`UOM with id '${id}' not found`);
		}

		await this.prisma.uom.delete({ where: { id } });
		return { message: 'UOM deleted successfully' };
	}
}
