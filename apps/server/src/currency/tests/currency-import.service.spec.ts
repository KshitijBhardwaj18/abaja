import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CurrencyImportService } from '../services/currency-import.service';
import { CurrencyParseService } from '../services/currency-parse.service';

describe('CurrencyImportService', () => {
	let service: CurrencyImportService;

	const mockPrisma = {
		currency: {
			findMany: jest.fn(),
		},
		$transaction: jest.fn(),
	};

	const mockCurrencyParseService = {
		parseCurrenciesFile: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CurrencyImportService,
				{ provide: PrismaService, useValue: mockPrisma },
				{ provide: CurrencyParseService, useValue: mockCurrencyParseService },
			],
		}).compile();

		service = module.get<CurrencyImportService>(CurrencyImportService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('uploadCurrencies', () => {
		const file = { buffer: Buffer.from('x') } as Express.Multer.File;
		const currencyRow = {
			isoCode: 'OMR',
			numericIsoCode: '512',
			symbol: 'ر.ع.',
			currencyName: 'Omani Rial',
		};

		it('creates new currencies when they do not exist', async () => {
			mockCurrencyParseService.parseCurrenciesFile.mockReturnValue({
				currencies: [currencyRow],
			});
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						currency: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						currency: {
							findUnique: jest.fn().mockResolvedValue(null),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadCurrencies(file);

			expect(result.created).toBe(1);
			expect(result.updated).toBe(0);
			expect(result.success).toBe(true);
		});

		it('updates existing currencies', async () => {
			mockCurrencyParseService.parseCurrenciesFile.mockReturnValue({
				currencies: [currencyRow],
			});
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						currency: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						currency: {
							findUnique: jest.fn().mockResolvedValue({ id: 'existing-1' }),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadCurrencies(file);

			expect(result.created).toBe(0);
			expect(result.updated).toBe(1);
		});

		it('handles mixed creates and updates', async () => {
			const currencyRow2 = {
				isoCode: 'USD',
				numericIsoCode: '840',
				symbol: '$',
				currencyName: 'US Dollar',
			};
			mockCurrencyParseService.parseCurrenciesFile.mockReturnValue({
				currencies: [currencyRow, currencyRow2],
			});

			let callCount = 0;
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						currency: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						currency: {
							findUnique: jest.fn().mockImplementation(() => {
								callCount++;
								return callCount === 1
									? Promise.resolve(null)
									: Promise.resolve({ id: 'existing-2' });
							}),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadCurrencies(file);

			expect(result.created).toBe(1);
			expect(result.updated).toBe(1);
		});
	});
});
