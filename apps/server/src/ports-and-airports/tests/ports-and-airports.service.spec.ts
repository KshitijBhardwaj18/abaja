import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PortsAndAirportsService } from '../services/ports-and-airports.service';

describe('PortsAndAirportsService', () => {
	let service: PortsAndAirportsService;

	const mockPrisma = {
		portAndAirport: {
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
				PortsAndAirportsService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<PortsAndAirportsService>(PortsAndAirportsService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getAll', () => {
		it('returns all ports and airports ordered by code', async () => {
			const items = [{ id: '1', code: 'OMMCT', name: 'Port Sultan Qaboos' }];
			mockPrisma.portAndAirport.findMany.mockResolvedValue(items);

			const result = await service.getAllPortsAndAirports();

			expect(result).toEqual(items);
			expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith({
				orderBy: { code: 'asc' },
			});
		});
	});

	describe('getPaginated', () => {
		it('returns paginated results', async () => {
			const items = [{ id: '1', code: 'OMMCT' }];
			mockPrisma.portAndAirport.findMany.mockResolvedValue(items);
			mockPrisma.portAndAirport.count.mockResolvedValue(1);

			const result = await service.getPortsAndAirports({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: items,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
		});

		it('filters by type when provided', async () => {
			mockPrisma.portAndAirport.findMany.mockResolvedValue([]);
			mockPrisma.portAndAirport.count.mockResolvedValue(0);

			await service.getPortsAndAirports({
				page: 1,
				limit: 20,
				type: 'PORT' as any,
			});

			expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { type: 'PORT' },
				})
			);
		});

		it('applies correct skip for page 2', async () => {
			mockPrisma.portAndAirport.findMany.mockResolvedValue([]);
			mockPrisma.portAndAirport.count.mockResolvedValue(30);

			const result = await service.getPortsAndAirports({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('filters by country when provided', async () => {
			mockPrisma.portAndAirport.findMany.mockResolvedValue([]);
			mockPrisma.portAndAirport.count.mockResolvedValue(0);

			await service.getPortsAndAirports({
				page: 1,
				limit: 20,
				country: 'Oman',
			});

			expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						country: { in: ['Oman'], mode: 'insensitive' },
					}),
				})
			);
		});

		it('filters by search across multiple fields', async () => {
			mockPrisma.portAndAirport.findMany.mockResolvedValue([]);
			mockPrisma.portAndAirport.count.mockResolvedValue(0);

			await service.getPortsAndAirports({
				page: 1,
				limit: 20,
				search: 'muscat',
			});

			expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						OR: expect.arrayContaining([
							{ code: { contains: 'muscat', mode: 'insensitive' } },
							{ name: { contains: 'muscat', mode: 'insensitive' } },
						]),
					}),
				})
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.portAndAirport.findMany.mockResolvedValue([]);
			mockPrisma.portAndAirport.count.mockResolvedValue(0);

			const result = await service.getPortsAndAirports({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('create', () => {
		const dto = {
			type: 'PORT' as any,
			code: 'OMMCT',
			name: 'Port Sultan Qaboos',
			city: 'Muscat',
			country: 'Oman',
		};

		it('creates when code does not exist', async () => {
			const created = { id: 'pa-1', ...dto };
			mockPrisma.portAndAirport.findUnique.mockResolvedValue(null);
			mockPrisma.portAndAirport.create.mockResolvedValue(created);

			const result = await service.createPortAndAirport(dto);

			expect(result).toEqual(created);
		});

		it('throws BadRequestException when code already exists', async () => {
			mockPrisma.portAndAirport.findUnique.mockResolvedValue({
				id: 'existing',
			});

			await expect(service.createPortAndAirport(dto)).rejects.toThrow(
				BadRequestException
			);
		});
	});

	describe('update', () => {
		const existing = { id: 'pa-1', code: 'OMMCT' };
		const dto = { name: 'Port Sultan Qaboos Updated' };

		it('updates when it exists', async () => {
			const updated = { ...existing, ...dto };
			mockPrisma.portAndAirport.findUnique.mockResolvedValue(existing);
			mockPrisma.portAndAirport.update.mockResolvedValue(updated);

			const result = await service.updatePortAndAirport('pa-1', dto);

			expect(result).toEqual(updated);
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.portAndAirport.findUnique.mockResolvedValue(null);

			await expect(
				service.updatePortAndAirport('nonexistent', dto)
			).rejects.toThrow(NotFoundException);
		});

		it('throws BadRequestException when updating to an existing code', async () => {
			mockPrisma.portAndAirport.findUnique
				.mockResolvedValueOnce(existing)
				.mockResolvedValueOnce({ id: 'other', code: 'OMDQM' });

			await expect(
				service.updatePortAndAirport('pa-1', { code: 'OMDQM' })
			).rejects.toThrow(BadRequestException);
		});

		it('allows updating to the same code', async () => {
			mockPrisma.portAndAirport.findUnique.mockResolvedValue(existing);
			mockPrisma.portAndAirport.update.mockResolvedValue(existing);

			const result = await service.updatePortAndAirport('pa-1', {
				code: 'OMMCT',
			});

			expect(result).toEqual(existing);
		});
	});

	describe('remove', () => {
		it('deletes when it exists', async () => {
			mockPrisma.portAndAirport.findUnique.mockResolvedValue({
				id: 'pa-1',
			});

			const result = await service.removePortAndAirport('pa-1');

			expect(result.message).toBe('Port/Airport deleted successfully');
			expect(mockPrisma.portAndAirport.delete).toHaveBeenCalledWith({
				where: { id: 'pa-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.portAndAirport.findUnique.mockResolvedValue(null);

			await expect(service.removePortAndAirport('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
