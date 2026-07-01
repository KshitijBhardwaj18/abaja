import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreatePayTermDto } from '../dto/create-pay-term.dto';
import type { PayTermsQueryDto } from '../dto/pay-terms-query.dto';
import type { UpdatePayTermDto } from '../dto/update-pay-term.dto';

@Injectable()
export class PayTermsService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.payTerm.count(),
			this.prisma.payTerm.count({ where: { isActive: true } }),
			this.prisma.payTerm.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getAllPayTerms() {
		return this.prisma.payTerm.findMany({
			orderBy: { code: 'asc' },
		});
	}

	async getPayTermById(id: string) {
		const payTerm = await this.prisma.payTerm.findUnique({ where: { id } });
		if (!payTerm) {
			throw new NotFoundException(`Payment term with id '${id}' not found`);
		}
		return payTerm;
	}

	async getPayTerms(query: PayTermsQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.PayTermWhereInput = {};
		if (query.search) {
			where.OR = [
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ description: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.payTerm.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { code: 'asc' },
			}),
			this.prisma.payTerm.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createPayTerm(dto: CreatePayTermDto) {
		try {
			await this.prisma.payTerm.create({
				data: {
					code: dto.code,
					description: dto.description,
					effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : null,
					effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
					isActive: dto.isActive ?? true,
				},
			});
			return { message: 'Payment term created successfully' };
		} catch (error: unknown) {
			if (
				error &&
				typeof error === 'object' &&
				'code' in error &&
				error.code === 'P2002'
			) {
				throw new BadRequestException(
					`Payment term with code '${dto.code}' already exists`
				);
			}
			throw error;
		}
	}

	async updatePayTerm(id: string, dto: UpdatePayTermDto) {
		const existing = await this.prisma.payTerm.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Payment term with id '${id}' not found`);
		}

		const data: Prisma.PayTermUpdateInput = {};
		if (dto.description !== undefined) data.description = dto.description;
		if (dto.effectiveFrom !== undefined)
			data.effectiveFrom = dto.effectiveFrom
				? new Date(dto.effectiveFrom)
				: null;
		if (dto.effectiveTo !== undefined)
			data.effectiveTo = dto.effectiveTo ? new Date(dto.effectiveTo) : null;
		if (dto.isActive !== undefined) data.isActive = dto.isActive;

		await this.prisma.payTerm.update({ where: { id }, data });
		return { message: 'Payment term updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.payTerm.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Payment term with id '${id}' not found`);
		}

		await this.prisma.payTerm.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Payment term ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deletePayTerm(id: string) {
		const existing = await this.prisma.payTerm.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Payment term with id '${id}' not found`);
		}

		await this.prisma.payTerm.delete({ where: { id } });
		return { message: 'Payment term deleted successfully' };
	}
}
