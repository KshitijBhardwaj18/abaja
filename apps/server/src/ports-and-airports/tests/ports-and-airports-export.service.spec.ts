import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PortsAndAirportsExportService } from '../services/ports-and-airports-export.service';

const mockHeaders = {
	value: ['Code', 'Type', 'Name', 'City', 'Country'],
};

jest.mock('@repo/constants', () => ({
	__esModule: true,
	get PORTS_AND_AIRPORTS_EXPORT_HEADERS() {
		return mockHeaders.value;
	},
}));

describe('PortsAndAirportsExportService', () => {
	let service: PortsAndAirportsExportService;

	const mockPrisma = {
		portAndAirport: {
			findMany: jest.fn(),
		},
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PortsAndAirportsExportService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<PortsAndAirportsExportService>(
			PortsAndAirportsExportService
		);
		mockHeaders.value = ['Code', 'Type', 'Name', 'City', 'Country'];
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('exports all items as Excel buffer', async () => {
		mockPrisma.portAndAirport.findMany.mockResolvedValue([
			{
				code: 'OMMCT',
				type: 'PORT',
				name: 'Port Sultan Qaboos',
				city: 'Muscat',
				country: 'Oman',
			},
			{
				code: 'OMSCT',
				type: 'AIRPORT',
				name: 'Muscat Intl',
				city: 'Muscat',
				country: 'Oman',
			},
		]);

		const result = await service.exportPortsAndAirports({
			page: 1,
			limit: 20,
		});

		expect(result.buffer).toBeInstanceOf(Buffer);
		expect(result.filename).toBe('ports-and-airports-export.xlsx');
	});

	it('throws when row data length does not match header count', async () => {
		mockPrisma.portAndAirport.findMany.mockResolvedValue([
			{
				code: 'OMMCT',
				type: 'PORT',
				name: 'Port Sultan Qaboos',
				city: 'Muscat',
				country: 'Oman',
			},
		]);

		mockHeaders.value = ['Code', 'Type', 'Name', 'City', 'Country', 'Extra'];

		await expect(
			service.exportPortsAndAirports({ page: 1, limit: 20 })
		).rejects.toThrow('Row data length (5) does not match header count (6)');
	});

	it('applies type filter', async () => {
		mockPrisma.portAndAirport.findMany.mockResolvedValue([]);

		await service.exportPortsAndAirports({
			page: 1,
			limit: 20,
			type: 'PORT' as any,
		});

		expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ type: 'PORT' }),
			})
		);
	});

	it('applies search filter', async () => {
		mockPrisma.portAndAirport.findMany.mockResolvedValue([]);

		await service.exportPortsAndAirports({
			page: 1,
			limit: 20,
			search: 'muscat',
		});

		expect(mockPrisma.portAndAirport.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({
					OR: expect.arrayContaining([
						{ code: { contains: 'muscat', mode: 'insensitive' } },
					]),
				}),
			})
		);
	});

	it('applies country filter', async () => {
		mockPrisma.portAndAirport.findMany.mockResolvedValue([]);

		await service.exportPortsAndAirports({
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
});
