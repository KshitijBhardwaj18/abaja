import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { ItemsExportService } from '../services/items-export.service';

const mockHeaders = {
	value: [
		'Code',
		'Name',
		'Description',
		'UOM',
		'Category',
		'HS Code',
		'Status',
		'Sites',
	],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get ITEMS_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('ItemsExportService', () => {
	let service: ItemsExportService;

	const mockPrisma = {
		item: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				ItemsExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<ItemsExportService>(ItemsExportService);
		mockHeaders.value = [
			'Code',
			'Name',
			'Description',
			'UOM',
			'Category',
			'HS Code',
			'Status',
			'Sites',
		];
		jest.clearAllMocks();
	});

	it('exports items as Excel buffer', async () => {
		mockPrisma.item.findMany.mockResolvedValue([
			{
				code: 'BLT001',
				name: 'Bolt',
				description: 'Steel bolt',
				uom: 'PCS',
				category: { name: 'Fasteners' },
				hsCode: '7318.15',
				status: 'APPROVED',
				itemSites: [{ site: { name: 'Site A' } }],
			},
		]);

		const result = await service.exportItems({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('items-services-export.xlsx');
	});

	it('uses items filename when type is ITEM', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		const result = await service.exportItems({
			page: 1,
			limit: 20,
			type: 'ITEM' as any,
		});

		expect(result.filename).toBe('items-export.xlsx');
	});

	it('uses services filename when type is SERVICE', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		const result = await service.exportItems({
			page: 1,
			limit: 20,
			type: 'SERVICE' as any,
		});

		expect(result.filename).toBe('services-export.xlsx');
	});

	it('exports with empty optional fields', async () => {
		mockPrisma.item.findMany.mockResolvedValue([
			{
				code: 'SVC001',
				name: 'Cleaning',
				description: null,
				uom: 'HR',
				category: { name: 'Services' },
				hsCode: null,
				status: 'PENDING_APPROVAL',
				itemSites: [],
			},
		]);

		const result = await service.exportItems({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.item.findMany.mockResolvedValue([
			{
				code: 'BLT001',
				name: 'Bolt',
				description: '',
				uom: 'PCS',
				category: { name: 'Fasteners' },
				hsCode: '',
				status: 'APPROVED',
				itemSites: [],
			},
		]);

		mockHeaders.value = [
			'Code',
			'Name',
			'Description',
			'UOM',
			'Category',
			'HS Code',
			'Status',
			'Sites',
			'Extra',
		];

		await expect(service.exportItems({ page: 1, limit: 20 })).rejects.toThrow(
			'Row data length (8) does not match header count (9)'
		);
	});

	it('applies type filter', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		await service.exportItems({
			page: 1,
			limit: 20,
			type: 'ITEM' as any,
		});

		expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ type: 'ITEM' }),
			})
		);
	});

	it('applies search filter', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		await service.exportItems({
			page: 1,
			limit: 20,
			search: 'bolt',
		});

		expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ name: { contains: 'bolt', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});

	it('applies categoryId filter', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		await service.exportItems({
			page: 1,
			limit: 20,
			categoryId: 'cat-1',
		});

		expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ categoryId: 'cat-1' }),
			})
		);
	});

	it('applies status filter', async () => {
		mockPrisma.item.findMany.mockResolvedValue([]);

		await service.exportItems({
			page: 1,
			limit: 20,
			status: 'APPROVED' as any,
		});

		expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ status: 'APPROVED' }),
			})
		);
	});
});
