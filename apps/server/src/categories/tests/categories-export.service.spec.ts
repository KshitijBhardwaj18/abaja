import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoriesExportService } from '../services/categories-export.service';

const mockHeaders = { value: ['Code', 'Category'] };

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get CATEGORIES_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('CategoriesExportService', () => {
	let service: CategoriesExportService;

	const mockPrisma = {
		category: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CategoriesExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<CategoriesExportService>(CategoriesExportService);
		mockHeaders.value = ['Code', 'Category'];
		jest.clearAllMocks();
	});

	it('exports categories as Excel buffer', async () => {
		mockPrisma.category.findMany.mockResolvedValue([
			{ code: 'RAW', name: 'Raw Materials' },
		]);

		const result = await service.exportCategories({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('categories-export.xlsx');
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.category.findMany.mockResolvedValue([
			{ code: 'RAW', name: 'Raw Materials' },
		]);

		mockHeaders.value = ['Code', 'Category', 'Extra'];

		await expect(
			service.exportCategories({ page: 1, limit: 20 })
		).rejects.toThrow('Row data length (2) does not match header count (3)');
	});

	it('applies ids filter', async () => {
		mockPrisma.category.findMany.mockResolvedValue([]);

		await service.exportCategories({
			page: 1,
			limit: 20,
			ids: ['id-1', 'id-2'],
		});

		expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					id: { in: ['id-1', 'id-2'] },
				}),
			})
		);
	});

	it('applies search filter', async () => {
		mockPrisma.category.findMany.mockResolvedValue([]);

		await service.exportCategories({
			page: 1,
			limit: 20,
			search: 'raw',
		});

		expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ code: { contains: 'raw', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});
});
