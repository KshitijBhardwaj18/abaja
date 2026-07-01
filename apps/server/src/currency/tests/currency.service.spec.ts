import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CurrencyService } from '../services/currency.service';

describe('CurrencyService', () => {
	let service: CurrencyService;

	const mockPrisma = {
		currency: {
			findMany: jest.fn(),
			findUnique: jest.fn(),
			create: jest.fn(),
			update: jest.fn(),
			delete: jest.fn(),
			count: jest.fn(),
		},
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CurrencyService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<CurrencyService>(CurrencyService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getStats', () => {
		it('returns total, withFxRate, withSymbol, countries counts', async () => {
			mockPrisma.currency.count
				.mockResolvedValueOnce(11)
				.mockResolvedValueOnce(8)
				.mockResolvedValueOnce(10)
				.mockResolvedValueOnce(11);

			const result = await service.getStats();

			expect(result).toEqual({
				total: 11,
				withFxRate: 8,
				withSymbol: 10,
				countries: 11,
			});
		});
	});

	describe('getAllCurrencies', () => {
		it('returns all currencies ordered by createdAt desc', async () => {
			const currencies = [
				{ id: '1', isoCode: 'OMR', currencyName: 'Omani Rial' },
			];
			mockPrisma.currency.findMany.mockResolvedValue(currencies);

			const result = await service.getAllCurrencies();

			expect(result).toEqual(currencies);
			expect(mockPrisma.currency.findMany).toHaveBeenCalledWith({
				orderBy: { createdAt: 'desc' },
			});
		});
	});

	describe('getCurrencies', () => {
		it('returns paginated currencies', async () => {
			const currencies = [
				{ id: '1', isoCode: 'OMR', currencyName: 'Omani Rial' },
			];
			mockPrisma.currency.findMany.mockResolvedValue(currencies);
			mockPrisma.currency.count.mockResolvedValue(1);

			const result = await service.getCurrencies({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: currencies,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
			expect(mockPrisma.currency.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 0, take: 20 })
			);
		});

		it('applies correct skip for page 2', async () => {
			mockPrisma.currency.findMany.mockResolvedValue([]);
			mockPrisma.currency.count.mockResolvedValue(30);

			const result = await service.getCurrencies({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.currency.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.currency.findMany.mockResolvedValue([]);
			mockPrisma.currency.count.mockResolvedValue(0);

			const result = await service.getCurrencies({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});

		it('filters by search', async () => {
			mockPrisma.currency.findMany.mockResolvedValue([]);
			mockPrisma.currency.count.mockResolvedValue(0);

			await service.getCurrencies({
				page: 1,
				limit: 20,
				search: 'rial',
			});

			expect(mockPrisma.currency.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						OR: expect.arrayContaining([
							{ currencyName: { contains: 'rial', mode: 'insensitive' } },
						]),
					}),
				})
			);
		});
	});

	describe('getCurrencyById', () => {
		it('returns the currency when found', async () => {
			const currency = { id: 'curr-1', isoCode: 'OMR' };
			mockPrisma.currency.findUnique.mockResolvedValue(currency);

			const result = await service.getCurrencyById('curr-1');

			expect(result).toEqual(currency);
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.currency.findUnique.mockResolvedValue(null);

			await expect(service.getCurrencyById('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('createCurrency', () => {
		const dto = { isoCode: 'OMR', currencyName: 'Omani Rial' };

		it('creates a currency when ISO code does not exist', async () => {
			const created = { id: 'curr-1', ...dto };
			mockPrisma.currency.findUnique.mockResolvedValue(null);
			mockPrisma.currency.create.mockResolvedValue(created);

			const result = await service.createCurrency(dto);

			expect(result).toEqual(created);
		});

		it('throws BadRequestException when ISO code already exists', async () => {
			mockPrisma.currency.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createCurrency(dto)).rejects.toThrow(
				BadRequestException
			);
		});
	});

	describe('updateCurrency', () => {
		const existing = { id: 'curr-1', isoCode: 'OMR' };
		const dto = { currencyName: 'Omani Rial Updated', symbol: 'ر.ع.' };

		it('updates a currency when it exists', async () => {
			const updated = { ...existing, ...dto };
			mockPrisma.currency.findUnique.mockResolvedValue(existing);
			mockPrisma.currency.update.mockResolvedValue(updated);

			const result = await service.updateCurrency('curr-1', dto);

			expect(result).toEqual(updated);
			expect(mockPrisma.currency.update).toHaveBeenCalledWith({
				where: { id: 'curr-1' },
				data: dto,
			});
		});

		it('throws NotFoundException when currency does not exist', async () => {
			mockPrisma.currency.findUnique.mockResolvedValue(null);

			await expect(service.updateCurrency('nonexistent', dto)).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('deleteCurrency', () => {
		it('deletes when it exists', async () => {
			mockPrisma.currency.findUnique.mockResolvedValue({ id: 'curr-1' });

			const result = await service.deleteCurrency('curr-1');

			expect(result.message).toBe('Currency deleted successfully');
			expect(mockPrisma.currency.delete).toHaveBeenCalledWith({
				where: { id: 'curr-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.currency.findUnique.mockResolvedValue(null);

			await expect(service.deleteCurrency('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
