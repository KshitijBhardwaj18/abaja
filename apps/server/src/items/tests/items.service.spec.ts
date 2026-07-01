import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { ItemsService } from '../services/items.service';

describe('ItemsService', () => {
	let service: ItemsService;

	const mockTx = {
		itemSite: {
			deleteMany: jest.fn(),
			update: jest.fn(),
			create: jest.fn(),
		},
		item: {
			update: jest.fn(),
		},
	};

	const mockPrisma = {
		item: {
			findMany: jest.fn(),
			findFirst: jest.fn(),
			findUnique: jest.fn(),
			create: jest.fn(),
			update: jest.fn(),
			delete: jest.fn(),
			count: jest.fn(),
		},
		category: {
			findUnique: jest.fn(),
		},
		$transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<unknown>) =>
			cb(mockTx)
		),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				ItemsService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<ItemsService>(ItemsService);
		jest.clearAllMocks();
		mockPrisma.$transaction.mockImplementation(
			(cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)
		);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getAllItems', () => {
		it('returns all items ordered by code', async () => {
			const items = [{ id: '1', code: 'ITM001', type: 'ITEM' }];
			mockPrisma.item.findMany.mockResolvedValue(items);

			const result = await service.getAllItems({ unapproved: false });

			expect(result).toEqual(items);
			expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					orderBy: { code: 'asc' },
				})
			);
		});

		it('filters by type when provided', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);

			await service.getAllItems({ type: 'ITEM' as any, unapproved: false });

			expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { type: 'ITEM', status: 'APPROVED' },
				})
			);
		});

		it('returns all types when type not provided', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);

			await service.getAllItems({ unapproved: false });

			expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { status: 'APPROVED' },
				})
			);
		});
	});

	describe('getItem', () => {
		it('returns item by id', async () => {
			const item = { id: 'item-1', code: 'BLT001' };
			mockPrisma.item.findUnique.mockResolvedValue(item);

			const result = await service.getItem('item-1');

			expect(result).toEqual(item);
			expect(mockPrisma.item.findUnique).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { id: 'item-1' },
					include: expect.objectContaining({ category: true }),
				})
			);
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(null);

			await expect(service.getItem('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('getItems', () => {
		it('returns paginated results', async () => {
			const items = [{ id: '1', code: 'ITM001' }];
			mockPrisma.item.findMany.mockResolvedValue(items);
			mockPrisma.item.count.mockResolvedValue(1);

			const result = await service.getItems({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: items,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
		});

		it('filters by type', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(0);

			await service.getItems({
				page: 1,
				limit: 20,
				type: 'SERVICE' as any,
			});

			expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({ type: 'SERVICE' }),
				})
			);
		});

		it('filters by search', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(0);

			await service.getItems({ page: 1, limit: 20, search: 'bolt' });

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

		it('filters by categoryId', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(0);

			await service.getItems({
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

		it('filters by status', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(0);

			await service.getItems({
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

		it('applies correct skip for page 2', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(30);

			const result = await service.getItems({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.item.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.item.findMany.mockResolvedValue([]);
			mockPrisma.item.count.mockResolvedValue(0);

			const result = await service.getItems({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('generateCode', () => {
		it('generates ITM0001 when no items exist', async () => {
			mockPrisma.item.findFirst.mockResolvedValue(null);

			const code = await service.generateCode('ITEM');

			expect(code).toBe('ITM0001');
		});

		it('increments from last item code', async () => {
			mockPrisma.item.findFirst.mockResolvedValue({ code: 'ITM0042' });

			const code = await service.generateCode('ITEM');

			expect(code).toBe('ITM0043');
		});

		it('generates SVC prefix for services', async () => {
			mockPrisma.item.findFirst.mockResolvedValue({ code: 'SVC0010' });

			const code = await service.generateCode('SERVICE');

			expect(code).toBe('SVC0011');
		});

		it('handles non-numeric last code gracefully', async () => {
			mockPrisma.item.findFirst.mockResolvedValue({ code: 'ITMxyz' });

			const code = await service.generateCode('ITEM');

			expect(code).toBe('ITM0001');
		});
	});

	describe('createItem', () => {
		const dto = {
			name: 'Bolt',
			uom: 'PCS',
			categoryId: 'cat-1',
		};

		it('creates with auto-generated code', async () => {
			mockPrisma.item.findFirst.mockResolvedValue(null);
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });
			mockPrisma.item.create.mockResolvedValue({});

			const result = await service.createItem(dto, 'ITEM', 'user-1');

			expect(result).toEqual({ message: 'Item created successfully' });
			expect(mockPrisma.item.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						type: 'ITEM',
						name: 'Bolt',
						code: 'ITM0001',
					}),
				})
			);
		});

		it('creates with sites', async () => {
			const dtoWithSites = { ...dto, sites: [{ siteId: 'site-1' }] };
			mockPrisma.item.findFirst.mockResolvedValue(null);
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });
			mockPrisma.item.create.mockResolvedValue({});

			await service.createItem(dtoWithSites, 'ITEM', 'user-1');

			expect(mockPrisma.item.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						itemSites: {
							create: [{ siteId: 'site-1' }],
						},
					}),
				})
			);
		});

		it('throws BadRequestException when category not found', async () => {
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(service.createItem(dto, 'ITEM', 'user-1')).rejects.toThrow(
				BadRequestException
			);
		});

		it('creates a service type with SVC prefix', async () => {
			mockPrisma.item.findFirst.mockResolvedValue({ code: 'SVC0005' });
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1' });
			mockPrisma.item.create.mockResolvedValue({});

			const result = await service.createItem(dto, 'SERVICE', 'user-1');

			expect(result).toEqual({ message: 'Service created successfully' });
			expect(mockPrisma.item.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						type: 'SERVICE',
						code: 'SVC0006',
					}),
				})
			);
		});
	});

	describe('updateItem', () => {
		const existing = {
			id: 'item-1',
			code: 'BLT001',
			categoryId: 'cat-1',
			type: 'ITEM',
		};

		it('updates when item exists', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockTx.item.update.mockResolvedValue({});

			const result = await service.updateItem('item-1', {
				name: 'Bolt Updated',
			});

			expect(result).toEqual({ message: 'Item updated successfully' });
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(null);

			await expect(
				service.updateItem('nonexistent', { name: 'X' })
			).rejects.toThrow(NotFoundException);
		});

		it('throws BadRequestException when category not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockPrisma.category.findUnique.mockResolvedValue(null);

			await expect(
				service.updateItem('item-1', { categoryId: 'bad-cat' })
			).rejects.toThrow(BadRequestException);
		});

		it('skips category check when same categoryId', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockTx.item.update.mockResolvedValue({});

			await service.updateItem('item-1', { categoryId: 'cat-1' });

			expect(mockPrisma.category.findUnique).not.toHaveBeenCalled();
		});

		it('deletes sites when deletedSiteIds provided', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockTx.item.update.mockResolvedValue({});

			await service.updateItem('item-1', {
				deletedSiteIds: ['site-1'],
			});

			expect(mockTx.itemSite.deleteMany).toHaveBeenCalledWith({
				where: { id: { in: ['site-1'] }, itemId: 'item-1' },
			});
		});

		it('creates new sites', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockTx.item.update.mockResolvedValue({});

			await service.updateItem('item-1', {
				sites: [{ siteId: 'site-new' }],
			});

			expect(mockTx.itemSite.create).toHaveBeenCalledWith({
				data: { itemId: 'item-1', siteId: 'site-new' },
			});
		});

		it('updates all scalar fields', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-2' });
			mockTx.item.update.mockResolvedValue({});

			await service.updateItem('item-1', {
				name: 'Updated',
				description: 'New desc',
				uom: 'KG',
				categoryId: 'cat-2',
				hsCode: '7318',
			});

			expect(mockTx.item.update).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						name: 'Updated',
						description: 'New desc',
						uom: 'KG',
						categoryId: 'cat-2',
						hsCode: '7318',
					}),
				})
			);
		});

		it('returns service message when updating a service', async () => {
			const serviceItem = { ...existing, type: 'SERVICE' };
			mockPrisma.item.findUnique.mockResolvedValue(serviceItem);
			mockTx.item.update.mockResolvedValue({});

			const result = await service.updateItem('item-1', { name: 'Updated' });

			expect(result).toEqual({ message: 'Service updated successfully' });
		});

		it('updates existing sites', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(existing);
			mockTx.item.update.mockResolvedValue({});

			await service.updateItem('item-1', {
				sites: [{ id: 'is-1', siteId: 'site-2' }],
			});

			expect(mockTx.itemSite.update).toHaveBeenCalledWith({
				where: { id: 'is-1' },
				data: { siteId: 'site-2' },
			});
		});
	});

	describe('approveItem', () => {
		it('approves a pending item', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'item-1',
				type: 'ITEM',
				status: 'PENDING_APPROVAL',
			});
			mockPrisma.item.update.mockResolvedValue({});

			const result = await service.approveItem('item-1', 'user-1');

			expect(result.message).toBe('Item approved successfully');
			expect(mockPrisma.item.update).toHaveBeenCalledWith({
				where: { id: 'item-1' },
				data: { status: 'APPROVED', actionedById: 'user-1' },
			});
		});

		it('approves a pending service', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'svc-1',
				type: 'SERVICE',
				status: 'PENDING_APPROVAL',
			});
			mockPrisma.item.update.mockResolvedValue({});

			const result = await service.approveItem('svc-1', 'user-1');

			expect(result.message).toBe('Service approved successfully');
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(null);

			await expect(
				service.approveItem('nonexistent', 'user-1')
			).rejects.toThrow(NotFoundException);
		});

		it('throws BadRequestException when already approved', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'item-1',
				type: 'ITEM',
				status: 'APPROVED',
			});

			await expect(service.approveItem('item-1', 'user-1')).rejects.toThrow(
				'Item is already approved'
			);
		});

		it('throws with Service label when service is not pending', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'svc-1',
				type: 'SERVICE',
				status: 'REJECTED',
			});

			await expect(service.approveItem('svc-1', 'user-1')).rejects.toThrow(
				'Service is already rejected'
			);
		});
	});

	describe('rejectItem', () => {
		it('rejects a pending item', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'item-1',
				type: 'ITEM',
				status: 'PENDING_APPROVAL',
			});
			mockPrisma.item.update.mockResolvedValue({});

			const result = await service.rejectItem('item-1', 'Not needed', 'user-1');

			expect(result.message).toBe('Item rejected');
		});

		it('rejects a pending service', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'svc-1',
				type: 'SERVICE',
				status: 'PENDING_APPROVAL',
			});
			mockPrisma.item.update.mockResolvedValue({});

			const result = await service.rejectItem('svc-1', 'Duplicate', 'user-1');

			expect(result.message).toBe('Service rejected');
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(null);

			await expect(
				service.rejectItem('nonexistent', 'reason', 'user-1')
			).rejects.toThrow(NotFoundException);
		});

		it('throws BadRequestException when already rejected', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'item-1',
				type: 'ITEM',
				status: 'REJECTED',
			});

			await expect(
				service.rejectItem('item-1', 'reason', 'user-1')
			).rejects.toThrow('Item is already rejected');
		});

		it('throws with Service label when service is not pending', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'svc-1',
				type: 'SERVICE',
				status: 'APPROVED',
			});

			await expect(
				service.rejectItem('svc-1', 'reason', 'user-1')
			).rejects.toThrow('Service is already approved');
		});
	});

	describe('removeItem', () => {
		it('deletes item and returns item message', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'item-1',
				type: 'ITEM',
			});

			const result = await service.removeItem('item-1');

			expect(result.message).toBe('Item deleted successfully');
			expect(mockPrisma.item.delete).toHaveBeenCalledWith({
				where: { id: 'item-1' },
			});
		});

		it('deletes service and returns service message', async () => {
			mockPrisma.item.findUnique.mockResolvedValue({
				id: 'svc-1',
				type: 'SERVICE',
			});

			const result = await service.removeItem('svc-1');

			expect(result.message).toBe('Service deleted successfully');
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.item.findUnique.mockResolvedValue(null);

			await expect(service.removeItem('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
