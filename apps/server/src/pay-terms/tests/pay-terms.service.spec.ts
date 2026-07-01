import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PayTermsService } from '../services/pay-terms.service';

describe('PayTermsService', () => {
	let service: PayTermsService;

	const mockPrisma = {
		payTerm: {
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
				PayTermsService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<PayTermsService>(PayTermsService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getStats', () => {
		it('returns total, active, inactive counts', async () => {
			mockPrisma.payTerm.count
				.mockResolvedValueOnce(53)
				.mockResolvedValueOnce(52)
				.mockResolvedValueOnce(1);

			const result = await service.getStats();

			expect(result).toEqual({ total: 53, active: 52, inactive: 1 });
		});
	});

	describe('getAllPayTerms', () => {
		it('returns all pay terms ordered by code', async () => {
			const items = [{ id: '1', code: 'A-NET', description: 'Net' }];
			mockPrisma.payTerm.findMany.mockResolvedValue(items);

			const result = await service.getAllPayTerms();

			expect(result).toEqual(items);
			expect(mockPrisma.payTerm.findMany).toHaveBeenCalledWith({
				orderBy: { code: 'asc' },
			});
		});
	});

	describe('getPayTerms', () => {
		it('returns paginated results', async () => {
			mockPrisma.payTerm.findMany.mockResolvedValue([]);
			mockPrisma.payTerm.count.mockResolvedValue(0);

			const result = await service.getPayTerms({ page: 1, limit: 10 });

			expect(result).toEqual({
				data: [],
				totalCount: 0,
				page: 1,
				limit: 10,
			});
		});

		it('applies search filter', async () => {
			mockPrisma.payTerm.findMany.mockResolvedValue([]);
			mockPrisma.payTerm.count.mockResolvedValue(0);

			await service.getPayTerms({ page: 1, limit: 10, search: 'net' });

			expect(mockPrisma.payTerm.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: {
						OR: [
							{ code: { contains: 'net', mode: 'insensitive' } },
							{
								description: {
									contains: 'net',
									mode: 'insensitive',
								},
							},
						],
					},
				})
			);
		});

		it('applies correct skip for page 2', async () => {
			mockPrisma.payTerm.findMany.mockResolvedValue([]);
			mockPrisma.payTerm.count.mockResolvedValue(30);

			const result = await service.getPayTerms({ page: 2, limit: 10 });

			expect(result.page).toBe(2);
			expect(mockPrisma.payTerm.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 10, take: 10 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.payTerm.findMany.mockResolvedValue([]);
			mockPrisma.payTerm.count.mockResolvedValue(0);

			const result = await service.getPayTerms({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(10);
		});
	});

	describe('createPayTerm', () => {
		const dto = { code: 'T-30', description: '30 days net' };

		it('creates when code does not exist', async () => {
			mockPrisma.payTerm.create.mockResolvedValue({});

			const result = await service.createPayTerm(dto);

			expect(result).toEqual({
				message: 'Payment term created successfully',
			});
		});

		it('throws BadRequestException on duplicate code (P2002)', async () => {
			mockPrisma.payTerm.create.mockRejectedValue({ code: 'P2002' });

			await expect(service.createPayTerm(dto)).rejects.toThrow(
				BadRequestException
			);
		});
	});

	describe('updatePayTerm', () => {
		const existing = { id: 'pt-1', code: 'T-30' };
		const dto = { description: 'Updated description' };

		it('updates when pay term exists', async () => {
			mockPrisma.payTerm.findUnique.mockResolvedValue(existing);
			mockPrisma.payTerm.update.mockResolvedValue({});

			const result = await service.updatePayTerm('pt-1', dto);

			expect(result).toEqual({
				message: 'Payment term updated successfully',
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.payTerm.findUnique.mockResolvedValue(null);

			await expect(service.updatePayTerm('nonexistent', dto)).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('deletePayTerm', () => {
		it('deletes when pay term exists', async () => {
			mockPrisma.payTerm.findUnique.mockResolvedValue({ id: 'pt-1' });

			const result = await service.deletePayTerm('pt-1');

			expect(result).toEqual({
				message: 'Payment term deleted successfully',
			});
			expect(mockPrisma.payTerm.delete).toHaveBeenCalledWith({
				where: { id: 'pt-1' },
			});
		});

		it('throws NotFoundException when not found', async () => {
			mockPrisma.payTerm.findUnique.mockResolvedValue(null);

			await expect(service.deletePayTerm('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
