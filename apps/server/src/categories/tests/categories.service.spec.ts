import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoriesService } from '../services/categories.service';

describe('CategoriesService', () => {
	let service: CategoriesService;

	const mockPrisma = {
		category: {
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
				CategoriesService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<CategoriesService>(CategoriesService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getStats', () => {
		it('returns total, active, inactive counts', async () => {
			mockPrisma.category.count
				.mockResolvedValueOnce(14)
				.mockResolvedValueOnce(12)
				.mockResolvedValueOnce(2);

			const result = await service.getStats();

			expect(result).toEqual({ total: 14, active: 12, inactive: 2 });
		});
	});

	describe('getAll', () => {
		it('returns all categories ordered by code', async () => {
			const items = [{ id: '1', code: 'RAW', name: 'Raw Materials' }];
			mockPrisma.category.findMany.mockResolvedValue(items);

			const result = await service.getAllCategories();

			expect(result).toEqual(items);
			expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
				orderBy: { code: 'asc' },
			});
		});
	});

	describe('getPaginated', () => {
		it('returns paginated results', async () => {
			const items = [{ id: '1', code: 'RAW' }];
			mockPrisma.category.findMany.mockResolvedValue(items);
			mockPrisma.category.count.mockResolvedValue(1);

			const result = await service.getCategories({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: items,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
		});

		it('filters by search', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockPrisma.category.count.mockResolvedValue(0);

			await service.getCategories({ page: 1, limit: 20, search: 'raw' });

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

		it('applies correct skip for page 2', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockPrisma.category.count.mockResolvedValue(30);

			const result = await service.getCategories({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.category.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockPrisma.category.count.mockResolvedValue(0);

			const result = await service.getCategories({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('create', () => {
		const dto = { code: 'RAW', name: 'Raw Materials' };

		it('creates when code does not exist', async () => {
			const created = { id: 'cat-1', ...dto };
			mockPrisma.category.findUnique.mockResolvedValue(null);
			mockPrisma.category.create.mockResolvedValue(created);

			const result = await service.createCategory(dto);

			expect(result).toEqual(created);
		});

		it('throws BadRequestException when code exists', async () => {
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createCategory(dto)).rejects.toThrow(
				BadRequestException
			);
		});
	});

	describe('update', () => {
		const existing = { id: 'cat-1', code: 'RAW' };
		const dto = { name: 'Raw Materials Updated' };

		it('updates when it exists', async () => {
			const updated = { ...existing, ...dto };
			mockPrisma.category.findUnique.mockResolvedValue(existing);
			mockPrisma.category.update.mockResolvedValue(updated);

			const result = await service.updateCategory('cat-1', dto);

			expect(result).toEqual(updated);
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(service.updateCategory('nonexistent', dto)).rejects.toThrow(
				NotFoundException
			);
		});

		it('throws BadRequestException when updating to existing code', async () => {
			mockPrisma.category.findUnique
				.mockResolvedValueOnce(existing)
				.mockResolvedValueOnce({ id: 'other', code: 'PKG' });

			await expect(
				service.updateCategory('cat-1', { code: 'PKG' })
			).rejects.toThrow(BadRequestException);
		});

		it('allows updating to same code', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(existing);
			mockPrisma.category.update.mockResolvedValue(existing);

			const result = await service.updateCategory('cat-1', { code: 'RAW' });

			expect(result).toEqual(existing);
		});
	});

	describe('getById', () => {
		it('returns the category when found', async () => {
			const cat = { id: 'cat-1', code: 'RAW', name: 'Raw Materials' };
			mockPrisma.category.findUnique.mockResolvedValue(cat);

			const result = await service.getCategoryById('cat-1');

			expect(result).toEqual(cat);
			expect(mockPrisma.category.findUnique).toHaveBeenCalledWith({
				where: { id: 'cat-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(service.getCategoryById('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('toggleActive', () => {
		it('deactivates an active category', async () => {
			mockPrisma.category.findUnique.mockResolvedValue({
				id: 'cat-1',
				isActive: true,
			});
			mockPrisma.category.update.mockResolvedValue({});

			const result = await service.toggleActive('cat-1');

			expect(result).toEqual({
				message: 'Category deactivated',
				isActive: false,
			});
			expect(mockPrisma.category.update).toHaveBeenCalledWith({
				where: { id: 'cat-1' },
				data: { isActive: false },
			});
		});

		it('activates an inactive category', async () => {
			mockPrisma.category.findUnique.mockResolvedValue({
				id: 'cat-1',
				isActive: false,
			});
			mockPrisma.category.update.mockResolvedValue({});

			const result = await service.toggleActive('cat-1');

			expect(result).toEqual({
				message: 'Category activated',
				isActive: true,
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(service.toggleActive('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('remove', () => {
		it('deletes when it exists', async () => {
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });

			const result = await service.removeCategory('cat-1');

			expect(result.message).toBe('Category deleted successfully');
			expect(mockPrisma.category.delete).toHaveBeenCalledWith({
				where: { id: 'cat-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(service.removeCategory('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
