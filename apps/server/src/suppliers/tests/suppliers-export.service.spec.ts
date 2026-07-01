import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { SuppliersExportService } from '../services/suppliers-export.service';

const mockHeaders = {
	value: [
		'Supplier',
		'Code',
		'Email',
		'Types',
		'Country',
		'Categories',
		'Onboarding Status',
	],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get SUPPLIERS_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('SuppliersExportService', () => {
	let service: SuppliersExportService;

	const mockPrisma = {
		supplier: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				SuppliersExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<SuppliersExportService>(SuppliersExportService);
		mockHeaders.value = [
			'Supplier',
			'Code',
			'Email',
			'Types',
			'Country',
			'Categories',
			'Onboarding Status',
		];
		jest.clearAllMocks();
	});

	it('exports suppliers as Excel buffer', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([
			{
				name: 'Acme',
				code: 'SUP-00001',
				email: 'acme@test.com',
				types: ['MANUFACTURER'],
				country: 'Oman',
				onboardingStatus: 'INVITED',
				categories: [{ category: { name: 'Raw Materials' } }],
			},
		]);

		const result = await service.exportSuppliers({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('suppliers-export.xlsx');
	});

	it('exports with empty optional fields', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([
			{
				name: 'Test',
				code: 'SUP-00002',
				email: 'test@test.com',
				types: [],
				country: null,
				onboardingStatus: 'INVITED',
				categories: [],
			},
		]);

		const result = await service.exportSuppliers({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
	});

	it('applies search filter', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([]);

		await service.exportSuppliers({
			page: 1,
			limit: 20,
			search: 'acme',
		});

		expect(mockPrisma.supplier.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ name: { contains: 'acme', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});

	it('applies status filter', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([]);

		await service.exportSuppliers({
			page: 1,
			limit: 20,
			status: 'INVITED' as any,
		});

		expect(mockPrisma.supplier.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					onboardingStatus: 'INVITED',
				}),
			})
		);
	});

	it('applies country filter', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([]);

		await service.exportSuppliers({
			page: 1,
			limit: 20,
			country: 'Oman',
		});

		expect(mockPrisma.supplier.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ country: 'Oman' }),
			})
		);
	});

	it('applies categoryId filter', async () => {
		mockPrisma.supplier.findMany.mockResolvedValue([]);

		await service.exportSuppliers({
			page: 1,
			limit: 20,
			categoryId: 'cat-1',
		});

		expect(mockPrisma.supplier.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					categories: { some: { categoryId: 'cat-1' } },
				}),
			})
		);
	});
});
