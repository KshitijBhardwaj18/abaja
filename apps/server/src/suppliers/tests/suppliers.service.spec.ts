import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { SuppliersService } from '../services/suppliers.service';

describe('SuppliersService', () => {
	let service: SuppliersService;

	const mockTx = {
		supplier: {
			findUnique: jest.fn(),
			findFirst: jest.fn(),
			create: jest.fn(),
		},
	};

	const mockPrisma = {
		supplier: {
			findMany: jest.fn(),
			findUnique: jest.fn(),
			findFirst: jest.fn(),
			create: jest.fn(),
			update: jest.fn(),
			count: jest.fn(),
		},
		category: {
			findMany: jest.fn(),
		},
		$transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<unknown>) =>
			cb(mockTx)
		),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				SuppliersService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<SuppliersService>(SuppliersService);
		jest.clearAllMocks();
		mockPrisma.$transaction.mockImplementation(
			(cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)
		);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getSuppliers', () => {
		it('returns paginated results', async () => {
			const items = [{ id: '1', name: 'Supplier A' }];
			mockPrisma.supplier.findMany.mockResolvedValue(items);
			mockPrisma.supplier.count.mockResolvedValue(1);

			const result = await service.getSuppliers({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: items,
				totalCount: 1,
				page: 1,
				limit: 20,
			});
		});

		it('filters by search', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(0);

			await service.getSuppliers({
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

		it('filters by status', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(0);

			await service.getSuppliers({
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

		it('filters by country', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(0);

			await service.getSuppliers({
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

		it('filters by categoryId', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(0);

			await service.getSuppliers({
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

		it('applies correct skip for page 2', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(30);

			const result = await service.getSuppliers({ page: 2, limit: 20 });

			expect(result.page).toBe(2);
			expect(mockPrisma.supplier.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 20, take: 20 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.supplier.findMany.mockResolvedValue([]);
			mockPrisma.supplier.count.mockResolvedValue(0);

			const result = await service.getSuppliers({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('createSupplier', () => {
		const dto = {
			name: 'Acme Corp',
			email: 'acme@example.com',
			types: ['MANUFACTURER'] as any[],
			country: 'Oman',
		};

		it('creates a supplier with auto-generated code', async () => {
			const created = { id: 'sup-1', ...dto, code: 'SUP-00001' };
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockTx.supplier.findUnique.mockResolvedValue(null);
			mockTx.supplier.findFirst.mockResolvedValue(null);
			mockTx.supplier.create.mockResolvedValue(created);

			const result = await service.createSupplier(dto, 'actor-1');

			expect(result).toEqual(created);
		});

		it('creates with categories', async () => {
			const dtoWithCats = { ...dto, categoryIds: ['cat-1'] };
			mockPrisma.category.findMany.mockResolvedValue([{ id: 'cat-1' }]);
			mockTx.supplier.findUnique.mockResolvedValue(null);
			mockTx.supplier.findFirst.mockResolvedValue(null);
			mockTx.supplier.create.mockResolvedValue({ id: 'sup-1' });

			await service.createSupplier(dtoWithCats, 'actor-1');

			expect(mockTx.supplier.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						categories: {
							create: [{ categoryId: 'cat-1' }],
						},
					}),
				})
			);
		});

		it('throws BadRequestException when email exists (in transaction)', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockTx.supplier.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createSupplier(dto, 'actor-1')).rejects.toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException for invalid category IDs', async () => {
			const dtoWithBadCats = { ...dto, categoryIds: ['bad-id'] };
			mockPrisma.category.findMany.mockResolvedValue([]);

			await expect(
				service.createSupplier(dtoWithBadCats, 'actor-1')
			).rejects.toThrow(BadRequestException);
		});

		it('retries on code collision and throws after 5 attempts', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			const codeError = { code: 'P2002', meta: { target: ['code'] } };
			mockPrisma.$transaction.mockImplementation(() =>
				Promise.reject(codeError)
			);

			await expect(service.createSupplier(dto, 'actor-1')).rejects.toThrow(
				'Failed to generate a unique supplier code'
			);
			expect(mockPrisma.$transaction).toHaveBeenCalledTimes(5);
		});

		it('throws on email collision from unique constraint', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			const emailError = { code: 'P2002', meta: { target: ['email'] } };
			mockPrisma.$transaction.mockImplementation(() =>
				Promise.reject(emailError)
			);

			await expect(service.createSupplier(dto, 'actor-1')).rejects.toThrow(
				BadRequestException
			);
		});

		it('rethrows non-object errors', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockPrisma.$transaction.mockImplementation(() =>
				Promise.reject('string error')
			);

			await expect(service.createSupplier(dto, 'actor-1')).rejects.toBe(
				'string error'
			);
		});

		it('rethrows unknown errors', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockPrisma.$transaction.mockImplementation(() =>
				Promise.reject(new Error('DB down'))
			);

			await expect(service.createSupplier(dto, 'actor-1')).rejects.toThrow(
				'DB down'
			);
		});

		it('handles non-numeric last code', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockTx.supplier.findUnique.mockResolvedValue(null);
			mockTx.supplier.findFirst.mockResolvedValue({ code: 'SUP-xyz' });
			mockTx.supplier.create.mockResolvedValue({ id: 'sup-1' });

			await service.createSupplier(dto, 'actor-1');

			expect(mockTx.supplier.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({ code: 'SUP-00001' }),
				})
			);
		});

		it('increments code from last supplier', async () => {
			mockPrisma.category.findMany.mockResolvedValue([]);
			mockTx.supplier.findUnique.mockResolvedValue(null);
			mockTx.supplier.findFirst.mockResolvedValue({
				code: 'SUP-00042',
			});
			mockTx.supplier.create.mockResolvedValue({ id: 'sup-1' });

			await service.createSupplier(dto, 'actor-1');

			expect(mockTx.supplier.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({ code: 'SUP-00043' }),
				})
			);
		});
	});

	describe('toggleSupplierStatus', () => {
		it('toggles ACTIVE to INACTIVE', async () => {
			mockPrisma.supplier.findUnique.mockResolvedValue({
				id: 'sup-1',
				status: 'ACTIVE',
			});
			mockPrisma.supplier.update.mockResolvedValue({});

			const result = await service.toggleSupplierStatus('sup-1');

			expect(result.message).toBe('Supplier status updated successfully');
			expect(mockPrisma.supplier.update).toHaveBeenCalledWith({
				where: { id: 'sup-1' },
				data: { status: 'INACTIVE' },
			});
		});

		it('toggles INACTIVE to ACTIVE', async () => {
			mockPrisma.supplier.findUnique.mockResolvedValue({
				id: 'sup-1',
				status: 'INACTIVE',
			});
			mockPrisma.supplier.update.mockResolvedValue({});

			await service.toggleSupplierStatus('sup-1');

			expect(mockPrisma.supplier.update).toHaveBeenCalledWith({
				where: { id: 'sup-1' },
				data: { status: 'ACTIVE' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.supplier.findUnique.mockResolvedValue(null);

			await expect(service.toggleSupplierStatus('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
