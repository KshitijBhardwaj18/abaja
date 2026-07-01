import { ConflictException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { DesignationService } from '../services/designation.service';

describe('DesignationService', () => {
	let service: DesignationService;

	const mockPrisma = {
		designation: {
			findMany: jest.fn(),
			findUnique: jest.fn(),
			findFirst: jest.fn(),
			create: jest.fn(),
			update: jest.fn(),
			count: jest.fn(),
		},
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				DesignationService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<DesignationService>(DesignationService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getAllDesignations', () => {
		it('returns all designations ordered by level asc', async () => {
			const designations = [{ id: '1', name: 'Purchase Head', level: 'L1' }];
			mockPrisma.designation.findMany.mockResolvedValue(designations);

			const result = await service.getAllDesignations();

			expect(result).toEqual(designations);
			expect(mockPrisma.designation.findMany).toHaveBeenCalledWith({
				orderBy: { level: 'asc' },
			});
		});
	});

	describe('getDesignations', () => {
		it('returns paginated designations with user count', async () => {
			const designations = [
				{ id: '1', name: 'Purchase Head', level: 'L1', _count: { users: 2 } },
			];
			mockPrisma.designation.findMany.mockResolvedValue(designations);
			mockPrisma.designation.count.mockResolvedValue(1);

			const result = await service.getDesignations({ page: 1, limit: 10 });

			expect(result).toEqual({
				data: designations,
				totalCount: 1,
				page: 1,
				limit: 10,
			});
			expect(mockPrisma.designation.findMany).toHaveBeenCalledWith({
				skip: 0,
				take: 10,
				include: { _count: { select: { users: true } } },
				orderBy: { level: 'asc' },
			});
		});

		it('applies correct skip for page 2', async () => {
			mockPrisma.designation.findMany.mockResolvedValue([]);
			mockPrisma.designation.count.mockResolvedValue(15);

			const result = await service.getDesignations({ page: 2, limit: 10 });

			expect(result.page).toBe(2);
			expect(mockPrisma.designation.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 10, take: 10 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.designation.findMany.mockResolvedValue([]);
			mockPrisma.designation.count.mockResolvedValue(0);

			const result = await service.getDesignations({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(10);
			expect(mockPrisma.designation.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 0, take: 10 })
			);
		});
	});

	describe('createDesignation', () => {
		const dto = {
			name: 'Purchase Head',
			level: 'L1',
			label: 'Purchase Head',
			description: 'Approves all',
			permissions: ['all'],
		};

		it('creates a designation when no duplicate exists', async () => {
			const created = { id: 'des-1', ...dto };
			mockPrisma.designation.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findFirst.mockResolvedValue(null);
			mockPrisma.designation.create.mockResolvedValue(created);

			const result = await service.createDesignation(dto);

			expect(result).toEqual(created);
			expect(mockPrisma.designation.findUnique).toHaveBeenCalledWith({
				where: { name_level: { name: dto.name, level: dto.level } },
			});
			expect(mockPrisma.designation.create).toHaveBeenCalledWith({
				data: dto,
			});
		});

		it('throws ConflictException when name+level already exists', async () => {
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createDesignation(dto)).rejects.toThrow(
				ConflictException
			);
		});

		it('throws ConflictException when same name exists (case-insensitive)', async () => {
			mockPrisma.designation.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findFirst.mockResolvedValue({
				id: 'existing',
				name: 'purchase head',
			});

			await expect(service.createDesignation(dto)).rejects.toThrow(
				ConflictException
			);
		});
	});

	describe('updateDesignation', () => {
		const existing = { id: 'des-1', name: 'Purchase Head', level: 'L1' };
		const dto = { name: 'Purchase Head Updated', level: 'L1' };

		it('updates a designation when it exists and no conflicts', async () => {
			const updated = { ...existing, ...dto };
			mockPrisma.designation.findUnique.mockResolvedValue(existing);
			mockPrisma.designation.findFirst
				.mockResolvedValueOnce(null)
				.mockResolvedValueOnce(null);
			mockPrisma.designation.update.mockResolvedValue(updated);

			const result = await service.updateDesignation('des-1', dto);

			expect(result).toEqual(updated);
			expect(mockPrisma.designation.update).toHaveBeenCalledWith({
				where: { id: 'des-1' },
				data: dto,
			});
		});

		it('throws NotFoundException when designation does not exist', async () => {
			mockPrisma.designation.findUnique.mockResolvedValue(null);

			await expect(
				service.updateDesignation('nonexistent', dto)
			).rejects.toThrow(NotFoundException);
		});

		it('throws ConflictException when another designation has same name+level', async () => {
			mockPrisma.designation.findUnique.mockResolvedValue(existing);
			mockPrisma.designation.findFirst.mockResolvedValueOnce({
				id: 'other',
				name: dto.name,
				level: dto.level,
			});

			await expect(service.updateDesignation('des-1', dto)).rejects.toThrow(
				ConflictException
			);
		});

		it('throws ConflictException when another designation has same name (case-insensitive)', async () => {
			mockPrisma.designation.findUnique.mockResolvedValue(existing);
			mockPrisma.designation.findFirst
				.mockResolvedValueOnce(null)
				.mockResolvedValueOnce({ id: 'other', name: 'purchase head updated' });

			await expect(service.updateDesignation('des-1', dto)).rejects.toThrow(
				ConflictException
			);
		});
	});
});
