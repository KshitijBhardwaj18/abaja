import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { UomService } from '../services/uom.service';

describe('UomService', () => {
	let service: UomService;

	const mockPrisma = {
		uom: {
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
			providers: [UomService, { provide: PrismaService, useValue: mockPrisma }],
		}).compile();

		service = module.get<UomService>(UomService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getStats', () => {
		it('returns total, quantityUnits, packagingUnits, weightMeasurements counts', async () => {
			mockPrisma.uom.count
				.mockResolvedValueOnce(50)
				.mockResolvedValueOnce(20)
				.mockResolvedValueOnce(10)
				.mockResolvedValueOnce(15);

			const result = await service.getStats();

			expect(result).toEqual({
				total: 50,
				quantityUnits: 20,
				packagingUnits: 10,
				weightMeasurements: 15,
			});
		});
	});

	describe('getUoms', () => {
		it('returns all UOMs ordered by createdAt desc', async () => {
			const uoms = [{ id: '1', uom: 'PCS', uomDesc: 'Pieces' }];
			mockPrisma.uom.findMany.mockResolvedValue(uoms);

			const result = await service.getUoms();

			expect(result).toEqual(uoms);
			expect(mockPrisma.uom.findMany).toHaveBeenCalledWith({
				orderBy: { createdAt: 'desc' },
			});
		});
	});

	describe('getPaginatedUoms', () => {
		it('returns paginated UOMs', async () => {
			const uoms = [{ id: '1', uom: 'PCS', uomDesc: 'Pieces' }];
			mockPrisma.uom.findMany.mockResolvedValue(uoms);
			mockPrisma.uom.count.mockResolvedValue(1);

			const result = await service.getPaginatedUoms({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: uoms,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
			expect(mockPrisma.uom.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 0, take: 20 })
			);
		});

		it('applies correct skip for page 2', async () => {
			mockPrisma.uom.findMany.mockResolvedValue([]);
			mockPrisma.uom.count.mockResolvedValue(30);

			const result = await service.getPaginatedUoms({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.uom.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.uom.findMany.mockResolvedValue([]);
			mockPrisma.uom.count.mockResolvedValue(0);

			const result = await service.getPaginatedUoms({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});

		it('filters by search', async () => {
			mockPrisma.uom.findMany.mockResolvedValue([]);
			mockPrisma.uom.count.mockResolvedValue(0);

			await service.getPaginatedUoms({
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

		it('filters by uomClass', async () => {
			mockPrisma.uom.findMany.mockResolvedValue([]);
			mockPrisma.uom.count.mockResolvedValue(0);

			await service.getPaginatedUoms({
				page: 1,
				limit: 20,
				uomClass: 'QUANTITY',
			});

			expect(mockPrisma.uom.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						uomClass: 'QUANTITY',
					}),
				})
			);
		});
	});

	describe('getUomById', () => {
		it('returns the UOM when found', async () => {
			const uom = { id: 'uom-1', uom: 'PCS' };
			mockPrisma.uom.findUnique.mockResolvedValue(uom);

			const result = await service.getUomById('uom-1');

			expect(result).toEqual(uom);
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.uom.findUnique.mockResolvedValue(null);

			await expect(service.getUomById('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('createUom', () => {
		const dto = { uom: 'PCS', uomDesc: 'Pieces' };

		it('creates a UOM when code does not exist', async () => {
			const created = { id: 'uom-1', ...dto };
			mockPrisma.uom.findUnique.mockResolvedValue(null);
			mockPrisma.uom.create.mockResolvedValue(created);

			const result = await service.createUom(dto);

			expect(result).toEqual(created);
		});

		it('throws BadRequestException when code already exists', async () => {
			mockPrisma.uom.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createUom(dto)).rejects.toThrow(BadRequestException);
		});
	});

	describe('updateUom', () => {
		const existing = { id: 'uom-1', uom: 'PCS' };
		const dto = { uomDesc: 'Pieces Updated', uomClass: 'Quantity' };

		it('updates a UOM when it exists', async () => {
			const updated = { ...existing, ...dto };
			mockPrisma.uom.findUnique.mockResolvedValue(existing);
			mockPrisma.uom.update.mockResolvedValue(updated);

			const result = await service.updateUom('uom-1', dto);

			expect(result).toEqual(updated);
			expect(mockPrisma.uom.update).toHaveBeenCalledWith({
				where: { id: 'uom-1' },
				data: dto,
			});
		});

		it('throws NotFoundException when UOM does not exist', async () => {
			mockPrisma.uom.findUnique.mockResolvedValue(null);

			await expect(service.updateUom('nonexistent', dto)).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('deleteUom', () => {
		it('deletes when it exists', async () => {
			mockPrisma.uom.findUnique.mockResolvedValue({ id: 'uom-1' });

			const result = await service.deleteUom('uom-1');

			expect(result.message).toBe('UOM deleted successfully');
			expect(mockPrisma.uom.delete).toHaveBeenCalledWith({
				where: { id: 'uom-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.uom.findUnique.mockResolvedValue(null);

			await expect(service.deleteUom('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
