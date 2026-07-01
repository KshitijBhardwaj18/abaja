import { NotFoundException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationSitesService } from '../services/organisation-sites.service';

describe('OrganisationSitesService', () => {
	let service: OrganisationSitesService;

	const mockOrganisation = {
		findUnique: jest.fn(),
	};

	const mockOrganisationSite = {
		findMany: jest.fn(),
		findUnique: jest.fn(),
		create: jest.fn(),
		update: jest.fn(),
		delete: jest.fn(),
		count: jest.fn(),
	};

	const mockPrisma = {
		organisation: mockOrganisation,
		organisationSite: mockOrganisationSite,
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
		it('generates orgCode-nameInitials', () => {
			expect(
				service.generateCodeFromName('OAI', 'Main Distribution Center')
			).toBe('OAI-MDC');
		});

		it('generates single letter for single word', () => {
			expect(service.generateCodeFromName('OAI', 'Warehouse')).toBe('OAI-W');
		});

		it('handles extra whitespace', () => {
			expect(service.generateCodeFromName('OAI', '  North  West  Hub  ')).toBe(
				'OAI-NWH'
			);
		});

		it('returns S for empty name', () => {
			expect(service.generateCodeFromName('OAI', '   ')).toBe('OAI-S');
		});
	});

	describe('generateUniqueCode', () => {
		it('returns base code when unique', async () => {
			mockOrganisation.findUnique.mockResolvedValue({ code: 'OAI' });
			mockOrganisationSite.findUnique.mockResolvedValue(null);

			const code = await service.generateUniqueCode('org-1', 'Main Hub');

			expect(code).toBe('OAI-MH');
		});

		it('appends suffix when base code exists', async () => {
			mockOrganisation.findUnique.mockResolvedValue({ code: 'OAI' });
			mockOrganisationSite.findUnique
				.mockResolvedValueOnce({ id: '1' }) // OAI-MH exists
				.mockResolvedValueOnce(null); // OAI-MH1 is free

			const code = await service.generateUniqueCode('org-1', 'Main Hub');

			expect(code).toBe('OAI-MH1');
		});

		it('increments suffix until unique', async () => {
			mockOrganisation.findUnique.mockResolvedValue({ code: 'OAI' });
			mockOrganisationSite.findUnique
				.mockResolvedValueOnce({ id: '1' }) // OAI-MH exists
				.mockResolvedValueOnce({ id: '2' }) // OAI-MH1 exists
				.mockResolvedValueOnce({ id: '3' }) // OAI-MH2 exists
				.mockResolvedValueOnce(null); // OAI-MH3 is free

			const code = await service.generateUniqueCode('org-1', 'Main Hub');

			expect(code).toBe('OAI-MH3');
		});
	});

	describe('getSiteById', () => {
		it('returns site when found', async () => {
			const site = { id: 's1', name: 'Site A', organisation: { id: 'org-1' } };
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
		it('returns paginated results', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			const result = await service.getSites({ page: 1, limit: 20 });

			expect(result).toEqual({
				data: [],
				totalCount: 0,
				page: 1,
				limit: 20,
			});
		});

		it('filters by organisationId', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			await service.getSites({
				page: 1,
				limit: 20,
				organisationId: 'org-1',
			});

			expect(mockOrganisationSite.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						organisationId: 'org-1',
					}),
				})
			);
		});

		it('filters by search', async () => {
			mockOrganisationSite.findMany.mockResolvedValue([]);
			mockOrganisationSite.count.mockResolvedValue(0);

			await service.getSites({
				page: 1,
				limit: 20,
				search: 'main',
			});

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

			const result = await service.getSites({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(20);
		});
	});

	describe('createSite', () => {
		it('creates a site with generated code', async () => {
			mockOrganisation.findUnique.mockResolvedValue({
				id: 'org-1',
				code: 'OAI',
			});
			mockOrganisationSite.findUnique.mockResolvedValue(null);
			mockOrganisationSite.create.mockResolvedValue({
				id: 's1',
				name: 'Main Hub',
				code: 'OAI-MH',
			});

			const result = await service.createSite({
				organisationId: 'org-1',
				name: 'Main Hub',
			});

			expect(result).toEqual({ message: 'Site created successfully' });
			expect(mockOrganisationSite.create).toHaveBeenCalledWith({
				data: {
					organisationId: 'org-1',
					name: 'Main Hub',
					code: 'OAI-MH',
					isActive: true,
				},
			});
		});

		it('throws NotFoundException when organisation not found', async () => {
			mockOrganisation.findUnique.mockResolvedValue(null);

			await expect(
				service.createSite({ organisationId: 'nonexistent', name: 'Site A' })
			).rejects.toThrow(NotFoundException);
		});
	});

	describe('updateSite', () => {
		it('updates site name', async () => {
			const site = { id: 's1', organisationId: 'org-1', name: 'Old Name' };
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
