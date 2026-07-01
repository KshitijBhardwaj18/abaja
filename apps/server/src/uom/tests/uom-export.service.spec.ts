import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { UomExportService } from '../services/uom-export.service';

const mockHeaders = {
	value: ['Code', 'Name', 'Class', 'Class Description'],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get UOM_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('UomExportService', () => {
	let service: UomExportService;

	const mockPrisma = {
		uom: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UomExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<UomExportService>(UomExportService);
		mockHeaders.value = ['Code', 'Name', 'Class', 'Class Description'];
		jest.clearAllMocks();
	});

	it('exports UOMs as Excel buffer', async () => {
		mockPrisma.uom.findMany.mockResolvedValue([
			{
				uom: 'PCS',
				uomDesc: 'Pieces',
				uomClass: 'QUANTITY',
				uomClassDesc: 'Quantity Units',
			},
		]);

		const result = await service.exportUoms({ page: 1, limit: 20 });

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('uoms-export.xlsx');
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.uom.findMany.mockResolvedValue([
			{
				uom: 'PCS',
				uomDesc: 'Pieces',
				uomClass: null,
				uomClassDesc: null,
			},
		]);

		mockHeaders.value = ['Code', 'Name'];

		await expect(service.exportUoms({ page: 1, limit: 20 })).rejects.toThrow(
			'Row data length (4) does not match header count (2)'
		);
	});

	it('applies ids filter', async () => {
		mockPrisma.uom.findMany.mockResolvedValue([]);

		await service.exportUoms({
			page: 1,
			limit: 20,
			ids: ['id-1', 'id-2'],
		});

		expect(mockPrisma.uom.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					id: { in: ['id-1', 'id-2'] },
				}),
			})
		);
	});

	it('applies search filter', async () => {
		mockPrisma.uom.findMany.mockResolvedValue([]);

		await service.exportUoms({
			page: 1,
			limit: 20,
			search: 'pieces',
		});

		expect(mockPrisma.uom.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ uomDesc: { contains: 'pieces', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});
});
