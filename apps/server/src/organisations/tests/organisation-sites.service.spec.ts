import { NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationSitesService } from '../services/organisation-sites.service';

describe('OrganisationSitesService', () => {
	let service: OrganisationSitesService;

	const mockUser = {
		findUnique: jest.fn(),
	};

	const mockOrganisation = {
		findUnique: jest.fn(),
		findMany: jest.fn(),
	};

	const mockOrganisationSite = {
		findMany: jest.fn(),
		findUnique: jest.fn(),
		create: jest.fn(),
		update: jest.fn(),
		delete: jest.fn(),
		count: jest.fn(),
	};

	const mockSiteOrganisation = {
		deleteMany: jest.fn(),
		createMany: jest.fn(),
		upsert: jest.fn(),
	};

	const mockPrisma = {
		user: mockUser,
		organisation: mockOrganisation,
		organisationSite: mockOrganisationSite,
		siteOrganisation: mockSiteOrganisation,
		$transaction: jest.fn((cb) => cb(mockPrisma)),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				OrganisationSitesService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<OrganisationSitesService>(OrganisationSitesService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('generateCodeFromName', () => {
		it('generates initials from name', () => {
			expect(service.generateCodeFromName('Main Distribution Center')).toBe(
				'MDC'
			);
		});

		it('generates single letter for single word', () => {
			expect(service.generateCodeFromName('Warehouse')).toBe('W');
		});

		it('handles extra whitespace', () => {
			expect(service.generateCodeFromName('  North  West  Hub  ')).toBe('NWH');
		});

		it('returns SITE for empty name', () => {
			expect(service.generateCodeFromName('   ')).toBe('SITE');
		});
	});

	describe('generateUniqueCode', () => {
		it('returns base code when unique', async () => {
			mockOrganisationSite.findUnique.mockResolvedValue(null);

			const code = await service.generateUniqueCode('Main Hub');

			expect(code).toBe('MH');
		});

		it('appends suffix when base code exists', async () => {
			mockOrganisationSite.findUnique
				.mockResolvedValueOnce({ id: '1' }) // MH exists
				.mockResolvedValueOnce(null); // MH1 is free

			const code = await service.generateUniqueCode('Main Hub');

			expect(code).toBe('MH1');
		});

		it('increments suffix until unique', async () => {
			mockOrganisationSite.findUnique
				.mockResolvedValueOnce({ id: '1' }) // MH exists
				.mockResolvedValueOnce({ id: '2' }) // MH1 exists
				.mockResolvedValueOnce({ id: '3' }) // MH2 exists
				.mockResolvedValueOnce(null); // MH3 is free

			const code = await service.generateUniqueCode('Main Hub');

			expect(code).toBe('MH3');
		});
	});

	describe('getSiteById', () => {
		it('returns site when found', async () => {
			const site = {
				id: 's1',
				name: 'Site A',
				organisations: [{ organisation: { id: 'org-1' } }],
			};
			mockOrganisationSite.findUnique.mockResolvedValue(site);

			const result = await service.getSiteById('s1');

			expect(result).toEqual(site);
		});

		it('throws NotFoundException when not found', async () => {
			mockOrganisationSite.findUnique.mockResolvedValue(null);

			await expect(service.getSiteById('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});

	describe('getAllSites', () => {
		it('returns all sites', async () => {
			const sites = [{ id: 's1', name: 'Site A' }];
			mockOrganisationSite.findMany.mockResolvedValue(sites);

			const result = await service.getAllSites();

			expect(result).toEqual(sites);
			expect(mockOrganisationSite.findMany).toHaveBeenCalledWith({
				orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
			});
		});
	});

	describe('getSites', () => {
		beforeEach(() => {
			mockUser.findUnique.mockResolvedValue({
				id: 'user-id',
				designation: null,
			});
		});

		it('throws NotFoundException when user not found', async () => {
			mockUser.findUnique.mockResolvedValue(null);

			await expect(
				service.getSites({ page: 1, limit: 20 }, 'user-id')
			).rejects.toThrow(NotFoundException);
		});

		it('returns paginated results', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			const result = await service.getSites({ page: 1, limit: 20 }, 'user-id');

			expect(result).toEqual({
				data: [],
				totalCount: 0,
				page: 1,
				limit: 20,
			});
		});

		it('filters by organisationId via the join relation', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			await service.getSites(
				{
					page: 1,
					limit: 20,
					organisationId: 'org-1',
				},
				'user-id'
			);

			expect(mockOrganisationSite.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						AND: [{ organisations: { some: { organisationId: 'org-1' } } }],
					}),
				})
			);
		});

		it('filters by search', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			await service.getSites(
				{
					page: 1,
					limit: 20,
					search: 'main',
				},
				'user-id'
			);

			expect(mockOrganisationSite.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						OR: [
							{ name: { contains: 'main', mode: 'insensitive' } },
							{ code: { contains: 'main', mode: 'insensitive' } },
						],
					}),
				})
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			const result = await service.getSites(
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

	describe('createSite', () => {
		it('creates a site linked to multiple organisations with a generated code', async () => {
			mockOrganisation.findMany.mockResolvedValue([
				{ id: 'org-1' },
				{ id: 'org-2' },
			]);
			mockOrganisationSite.findUnique.mockResolvedValue(null);
			mockOrganisationSite.create.mockResolvedValue({
				id: 's1',
				name: 'Main Hub',
				code: 'MH',
			});

			const result = await service.createSite({
				organisationIds: ['org-1', 'org-2'],
				name: 'Main Hub',
			});

			expect(result).toEqual({ message: 'Site created successfully' });
			expect(mockOrganisationSite.create).toHaveBeenCalledWith({
				data: {
					name: 'Main Hub',
					code: 'MH',
					isActive: true,
					organisations: {
						create: [{ organisationId: 'org-1' }, { organisationId: 'org-2' }],
					},
				},
			});
		});

		it('throws NotFoundException when an organisation is not found', async () => {
			mockOrganisation.findMany.mockResolvedValue([]);

			await expect(
				service.createSite({ organisationIds: ['nonexistent'], name: 'Site A' })
			).rejects.toThrow(NotFoundException);
		});
	});

	describe('updateSite', () => {
		it('updates site name', async () => {
			const site = { id: 's1', name: 'Old Name' };
			mockOrganisationSite.findUnique.mockResolvedValue(site);
			mockOrganisationSite.update.mockResolvedValue({
				...site,
				name: 'New Name',
			});

			const result = await service.updateSite('s1', { name: 'New Name' });

			expect(result).toEqual({ message: 'Site updated successfully' });
			expect(mockOrganisationSite.update).toHaveBeenCalledWith({
				where: { id: 's1' },
				data: { name: 'New Name' },
			});
			expect(mockSiteOrganisation.deleteMany).not.toHaveBeenCalled();
		});

		it('replaces organisation links when organisationIds provided', async () => {
			const site = { id: 's1', name: 'Site A' };
			mockOrganisationSite.findUnique.mockResolvedValue(site);
			mockOrganisation.findMany.mockResolvedValue([{ id: 'org-2' }]);
			mockOrganisationSite.update.mockResolvedValue(site);

			await service.updateSite('s1', { organisationIds: ['org-2'] });

			expect(mockSiteOrganisation.deleteMany).toHaveBeenCalledWith({
				where: { siteId: 's1' },
			});
			expect(mockSiteOrganisation.createMany).toHaveBeenCalledWith({
				data: [{ siteId: 's1', organisationId: 'org-2' }],
			});
		});

		it('throws NotFoundException when site not found', async () => {
			mockOrganisationSite.findUnique.mockResolvedValue(null);

			await expect(
				service.updateSite('nonexistent', { name: 'X' })
			).rejects.toThrow(NotFoundException);
		});
	});

	describe('removeSite', () => {
		it('deletes when site exists', async () => {
			mockOrganisationSite.findUnique.mockResolvedValue({ id: 's1' });

			const result = await service.removeSite('s1');

			expect(result).toEqual({ message: 'Site deleted successfully' });
			expect(mockOrganisationSite.delete).toHaveBeenCalledWith({
				where: { id: 's1' },
			});
		});

		it('throws NotFoundException when site not found', async () => {
			mockOrganisationSite.findUnique.mockResolvedValue(null);

			await expect(service.removeSite('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});
