import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateCurrencyDto } from '../dto/create-currency.dto';
import type { CurrencyQueryDto } from '../dto/currency-query.dto';
import type { UpdateCurrencyDto } from '../dto/update-currency.dto';

@Injectable()
export class CurrencyService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, withFxRate, withSymbol, countries] = await Promise.all([
			this.prisma.currency.count(),
			this.prisma.currency.count({
				where: { rateToOmanRial: { not: null } },
			}),
			this.prisma.currency.count({
				where: { symbol: { not: null } },
			}),
			this.prisma.currency.count({
				where: { countryOrRegion: { not: null } },
			}),
		]);
		return { total, withFxRate, withSymbol, countries };
	}

	async getAllCurrencies() {
		return await this.prisma.currency.findMany({
			orderBy: { createdAt: 'desc' },
		});
	}

	async getCurrencies(query: CurrencyQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.CurrencyWhereInput = {};
		if (query.search) {
			where.OR = [
				{ isoCode: { contains: query.search, mode: 'insensitive' } },
				{ currencyName: { contains: query.search, mode: 'insensitive' } },
				{ countryOrRegion: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [currencies, totalCount] = await Promise.all([
			this.prisma.currency.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { isoCode: 'asc' },
			}),
			this.prisma.currency.count({ where }),
		]);

		return { data: currencies, totalCount, page, limit: pageSize };
	}

	async getCurrencyById(id: string) {
		const currency = await this.prisma.currency.findUnique({
			where: { id },
		});
		if (!currency) {
			throw new NotFoundException(`Currency with id '${id}' not found`);
		}
		return currency;
	}

	async createCurrency(dto: CreateCurrencyDto) {
		const existing = await this.prisma.currency.findUnique({
			where: { isoCode: dto.isoCode },
		});

		if (existing) {
			throw new BadRequestException(
				`Currency with ISO code '${dto.isoCode}' already exists`
			);
		}

		return await this.prisma.currency.create({
			data: dto,
		});
	}

	async updateCurrency(id: string, dto: UpdateCurrencyDto) {
		const existing = await this.prisma.currency.findUnique({ where: { id } });
		if (!existing) {
			throw new NotFoundException(`Currency with id '${id}' not found`);
		}

		return await this.prisma.currency.update({
			where: { id },
			data: dto,
		});
	}

	async deleteCurrency(id: string) {
		const existing = await this.prisma.currency.findUnique({ where: { id } });
		if (!existing) {
			throw new NotFoundException(`Currency with id '${id}' not found`);
		}

		await this.prisma.currency.delete({ where: { id } });
		return { message: 'Currency deleted successfully' };
	}
}
