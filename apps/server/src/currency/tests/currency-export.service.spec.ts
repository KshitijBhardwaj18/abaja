import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CurrencyExportService } from '../services/currency-export.service';

const mockHeaders = {
	value: ['Code', 'Name', 'Country', 'Symbol', 'Numeric Code', 'Rate → OMR'],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get CURRENCY_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('CurrencyExportService', () => {
	let service: CurrencyExportService;

	const mockPrisma = {
		currency: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CurrencyExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<CurrencyExportService>(CurrencyExportService);
		mockHeaders.value = [
			'Code',
			'Name',
			'Country',
			'Symbol',
			'Numeric Code',
			'Rate → OMR',
		];
		jest.clearAllMocks();
	});

	it('exports currencies as Excel buffer', async () => {
		mockPrisma.currency.findMany.mockResolvedValue([
			{
				isoCode: 'OMR',
				currencyName: 'Omani Rial',
				countryOrRegion: 'Oman',
				symbol: 'ر.ع.',
				numericIsoCode: '512',
				rateToOmanRial: 1,
			},
		]);

		const result = await service.exportCurrencies({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('currencies-export.xlsx');
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.currency.findMany.mockResolvedValue([
			{
				isoCode: 'OMR',
				currencyName: 'Omani Rial',
				countryOrRegion: null,
				symbol: null,
				numericIsoCode: null,
				rateToOmanRial: null,
			},
		]);

		mockHeaders.value = ['Code', 'Name'];

		await expect(
			service.exportCurrencies({ page: 1, limit: 20 })
		).rejects.toThrow('Row data length (6) does not match header count (2)');
	});

	it('applies ids filter', async () => {
		mockPrisma.currency.findMany.mockResolvedValue([]);

		await service.exportCurrencies({
			page: 1,
			limit: 20,
			ids: ['id-1', 'id-2'],
		});

		expect(mockPrisma.currency.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					id: { in: ['id-1', 'id-2'] },
				}),
			})
		);
	});

	it('applies search filter', async () => {
		mockPrisma.currency.findMany.mockResolvedValue([]);

		await service.exportCurrencies({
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
