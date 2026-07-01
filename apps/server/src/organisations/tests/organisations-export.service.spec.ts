import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationsExportService } from '../services/organisations-export.service';

const mockHeaders = {
	value: [
		'Name',
		'Code',
		'ISO Form No.',
		'Address',
		'FM Approval',
		'Sites',
		'Categories',
	],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get ORGANISATIONS_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('OrganisationsExportService', () => {
	let service: OrganisationsExportService;

	const mockPrisma = {
		organisation: { findMany: jest.fn() },
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				OrganisationsExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<OrganisationsExportService>(
			OrganisationsExportService
		);
		mockHeaders.value = [
			'Name',
			'Code',
			'ISO Form No.',
			'Address',
			'FM Approval',
			'Sites',
			'Categories',
		];
		jest.clearAllMocks();
	});

	it('exports organisations as Excel buffer', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([
			{
				name: 'Org 1',
				code: 'ORG1',
				isoFormNumber: 'ORG/F/53',
				address: '123 Main St',
				isFMApprovalRequired: true,
				organisationSites: [{ name: 'Site A' }],
				categories: [{ category: { name: 'Raw Materials' } }],
			},
		]);

		const result = await service.exportOrganisations({
			page: 1,
			limit: 20,
		});

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('organisations-export.xlsx');
	});

	it('exports with empty optional fields', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([
			{
				name: 'Org 2',
				code: 'ORG2',
				isoFormNumber: null,
				address: null,
				isFMApprovalRequired: false,
				organisationSites: [],
				categories: [],
			},
		]);

		const result = await service.exportOrganisations({
			page: 1,
			limit: 20,
		});

		expect(result.buffer).toBeInstanceOf(Buffer);
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([
			{
				name: 'Org 1',
				code: 'ORG1',
				isoFormNumber: 'ORG/F/53',
				address: '123 Main St',
				isFMApprovalRequired: true,
				organisationSites: [{ name: 'Site A' }],
				categories: [{ category: { name: 'Raw Materials' } }],
			},
		]);

		mockHeaders.value = [
			'Name',
			'Code',
			'ISO',
			'Address',
			'FM',
			'Sites',
			'Categories',
			'Extra',
		];

		await expect(
			service.exportOrganisations({ page: 1, limit: 20 })
		).rejects.toThrow('Row data length (7) does not match header count (8)');
	});

	it('applies search filter', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([]);

		await service.exportOrganisations({
			page: 1,
			limit: 20,
			search: 'oman',
		});

		expect(mockPrisma.organisation.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ name: { contains: 'oman', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});

	it('applies categoryId filter', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([]);

		await service.exportOrganisations({
			page: 1,
			limit: 20,
			categoryId: 'cat-1',
		});

		expect(mockPrisma.organisation.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					categories: { some: { categoryId: 'cat-1' } },
				}),
			})
		);
	});

	it('applies isFMApprovalRequired filter', async () => {
		mockPrisma.organisation.findMany.mockResolvedValue([]);

		await service.exportOrganisations({
			page: 1,
			limit: 20,
			isFMApprovalRequired: true,
		} as any);

		expect(mockPrisma.organisation.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					isFMApprovalRequired: true,
				}),
			})
		);
	});
});
