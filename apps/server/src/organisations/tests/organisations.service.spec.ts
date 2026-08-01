import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationsService } from '../services/organisations.service';

describe('OrganisationsService', () => {
	let service: OrganisationsService;

	const mockOrganisation = {
		findMany: jest.fn(),
		findUnique: jest.fn(),
		create: jest.fn(),
		update: jest.fn(),
		delete: jest.fn(),
		count: jest.fn(),
	};

	const mockCategory = {
		findMany: jest.fn(),
	};

	const mockOrganisationCategory = {
		deleteMany: jest.fn(),
		upsert: jest.fn(),
	};

	const mockOrganisationSite = {
		count: jest.fn(),
	};

	const mockPrisma = {
		organisation: mockOrganisation,
		organisationSite: mockOrganisationSite,
		category: mockCategory,
		organisationCategory: mockOrganisationCategory,
		$transaction: jest.fn((cb: (tx: unknown) => Promise<unknown>) =>
			cb({
				organisation: mockOrganisation,
				organisationCategory: mockOrganisationCategory,
			})
		),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				OrganisationsService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<OrganisationsService>(OrganisationsService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('getStats', () => {
		it('returns organisation and site counts', async () => {
			mockOrganisation.count.mockResolvedValueOnce(10).mockResolvedValueOnce(8);
			mockOrganisationSite.count
				.mockResolvedValueOnce(25)
				.mockResolvedValueOnce(20);

			const result = await service.getStats('user-id');

			expect(result).toEqual({
				totalOrganisations: 10,
				activeOrganisations: 8,
				totalSites: 25,
				activeSites: 20,
			});
		});
	});

	describe('getAllOrganisations', () => {
		it('returns all organisations', async () => {
			const items = [{ id: '1', name: 'Org 1' }];
			mockOrganisation.findMany.mockResolvedValue(items);

			const result = await service.getAllOrganisations();

			expect(result).toEqual(items);
		});
	});

	describe('getOrganisations', () => {
		it('returns paginated results', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);
			mockOrganisation.count.mockResolvedValue(0);

			const result = await service.getOrganisations(
				{ page: 1, limit: 20 },
				'user-id'
			);

			expect(result).toEqual({
				data: [],
				totalCount: 0,
				page: 1,
				limit: 20,
			});
		});

		it('filters by search', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);
			mockOrganisation.count.mockResolvedValue(0);

			await service.getOrganisations(
				{ page: 1, limit: 20, search: 'oman' },
				'user-id'
			);

			expect(mockOrganisation.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						OR: expect.arrayContaining([
							{ name: { contains: 'oman', mode: 'insensitive' } },
						]),
					}),
				})
			);
		});

		it('filters by categoryId', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);
			mockOrganisation.count.mockResolvedValue(0);

			await service.getOrganisations(
				{
					page: 1,
					limit: 20,
					categoryId: 'cat-1',
				},
				'user-id'
			);

			expect(mockOrganisation.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						categories: { some: { categoryId: 'cat-1' } },
					}),
				})
			);
		});

		it('filters by isFMApprovalRequired', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);
			mockOrganisation.count.mockResolvedValue(0);

			await service.getOrganisations(
				{
					page: 1,
					limit: 20,
					isFMApprovalRequired: true,
				} as any,
				'user-id'
			);

			expect(mockOrganisation.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						isFMApprovalRequired: true,
					}),
				})
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);
			mockOrganisation.count.mockResolvedValue(0);

			const result = await service.getOrganisations(
				{
					page: Number.NaN,
					limit: Number.NaN,
				},
				'user-id'
			);

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('createOrganisation', () => {
		const dto = { name: 'Org 1', code: 'ORG1' };

		it('creates when code does not exist', async () => {
			const created = { id: 'org-1', ...dto };
			mockOrganisation.findUnique.mockResolvedValue(null);
			mockOrganisation.create.mockResolvedValue(created);

			const result = await service.createOrganisation(dto);

			expect(result).toEqual(created);
		});

		it('creates with categoryIds', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);
			mockOrganisation.create.mockResolvedValue({ id: 'org-1' });
			mockCategory.findMany.mockResolvedValue([{ id: 'cat-1' }]);

			await service.createOrganisation({
				...dto,
				categoryIds: ['cat-1'],
			});

			expect(mockOrganisation.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						categories: { create: [{ categoryId: 'cat-1' }] },
					}),
				})
			);
		});

		it('deduplicates categoryIds', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);
			mockOrganisation.create.mockResolvedValue({ id: 'org-1' });
			mockCategory.findMany.mockResolvedValue([{ id: 'cat-1' }]);

			await service.createOrganisation({
				...dto,
				categoryIds: ['cat-1', 'cat-1', 'cat-1'],
			});

			expect(mockOrganisation.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({
						categories: { create: [{ categoryId: 'cat-1' }] },
					}),
				})
			);
		});

		it('throws BadRequestException when code exists', async () => {
			mockOrganisation.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createOrganisation(dto)).rejects.toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException for invalid categoryIds', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);
			mockCategory.findMany.mockResolvedValue([]);

			await expect(
				service.createOrganisation({
					...dto,
					categoryIds: ['invalid-id'],
				})
			).rejects.toThrow(BadRequestException);
		});
	});

	describe('updateOrganisation', () => {
		const existing = { id: 'org-1', code: 'ORG1' };

		it('updates basic fields', async () => {
			mockOrganisation.findUnique.mockResolvedValue(existing);
			mockOrganisation.update.mockResolvedValue(existing);

			await service.updateOrganisation('org-1', {
				name: 'Updated',
				isoFormNumber: 'ORG/F/53',
				address: '123 Main St',
				isFMApprovalRequired: true,
			});

			expect(mockOrganisation.update).toHaveBeenCalled();
		});

		it('throws NotFoundException when not found', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);

			await expect(
				service.updateOrganisation('nonexistent', { name: 'X' })
			).rejects.toThrow(NotFoundException);
		});

		it('throws BadRequestException when updating to existing code', async () => {
			mockOrganisation.findUnique
				.mockResolvedValueOnce(existing)
				.mockResolvedValueOnce({ id: 'other', code: 'OTHER' });

			await expect(
				service.updateOrganisation('org-1', { code: 'OTHER' })
			).rejects.toThrow(BadRequestException);
		});

		it('allows updating to same code', async () => {
			mockOrganisation.findUnique.mockResolvedValue(existing);
			mockOrganisation.update.mockResolvedValue(existing);

			await service.updateOrganisation('org-1', { code: 'ORG1' });

			expect(mockOrganisation.update).toHaveBeenCalled();
		});

		it('deletes categories with deletedCategoryIds', async () => {
			mockOrganisation.findUnique.mockResolvedValue(existing);
			mockOrganisation.update.mockResolvedValue(existing);

			await service.updateOrganisation('org-1', {
				deletedCategoryIds: ['cat-1'],
			});

			expect(mockOrganisationCategory.deleteMany).toHaveBeenCalledWith({
				where: {
					organisationId: 'org-1',
					categoryId: { in: ['cat-1'] },
				},
			});
		});

		it('upserts categoryIds using unique constraint', async () => {
			mockOrganisation.findUnique.mockResolvedValue(existing);
			mockOrganisation.update.mockResolvedValue(existing);
			mockCategory.findMany.mockResolvedValue([
				{ id: 'cat-1' },
				{ id: 'cat-2' },
			]);

			await service.updateOrganisation('org-1', {
				categoryIds: ['cat-1', 'cat-2'],
			});

			expect(mockOrganisationCategory.upsert).toHaveBeenCalledTimes(2);
			expect(mockOrganisationCategory.upsert).toHaveBeenCalledWith({
				where: {
					organisationId_categoryId: {
						organisationId: 'org-1',
						categoryId: 'cat-1',
					},
				},
				update: {},
				create: { organisationId: 'org-1', categoryId: 'cat-1' },
			});
		});

		it('throws BadRequestException for invalid categoryIds on update', async () => {
			mockOrganisation.findUnique.mockResolvedValue(existing);
			mockCategory.findMany.mockResolvedValue([]);

			await expect(
				service.updateOrganisation('org-1', {
					categoryIds: ['invalid-id'],
				})
			).rejects.toThrow(BadRequestException);
		});
	});

	describe('removeOrganisation', () => {
		it('deletes when it exists', async () => {
			mockOrganisation.findUnique.mockResolvedValue({ id: 'org-1' });

			const result = await service.removeOrganisation('org-1');

			expect(result.message).toBe('Organisation deleted successfully');
		});

		it('throws NotFoundException when not found', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);

			await expect(service.removeOrganisation('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
