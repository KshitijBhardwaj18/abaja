import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PortsAndAirportsImportService } from '../services/ports-and-airports-import.service';
import { PortsAndAirportsParseService } from '../services/ports-and-airports-parse.service';

describe('PortsAndAirportsImportService', () => {
	let service: PortsAndAirportsImportService;

	const mockPortAndAirport = {
		findUnique: jest.fn(),
		upsert: jest.fn(),
	};

	const mockPrisma = {
		$transaction: jest.fn((cb: (tx: unknown) => Promise<void>) =>
			cb({ portAndAirport: mockPortAndAirport })
		),
	};

	const mockParseService = {
		parseFile: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PortsAndAirportsImportService,
				{ provide: PrismaService, useValue: mockPrisma },
				{
					provide: PortsAndAirportsParseService,
					useValue: mockParseService,
				},
			],
		}).compile();

		service = module.get<PortsAndAirportsImportService>(
			PortsAndAirportsImportService
		);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	const itemRow = {
		type: 'PORT',
		code: 'OMMCT',
		name: 'Port Sultan Qaboos',
		city: 'Muscat',
		country: 'Oman',
	};

	it('creates new items when they do not exist', async () => {
		mockParseService.parseFile.mockReturnValue({
			items: [itemRow],
		});
		mockPortAndAirport.findUnique.mockResolvedValue(null);

		const result = await service.upload({
			buffer: Buffer.from('test'),
		} as Express.Multer.File);

		expect(result.created).toBe(1);
		expect(result.updated).toBe(0);
		expect(mockPortAndAirport.upsert).toHaveBeenCalled();
	});

	it('updates existing items', async () => {
		mockParseService.parseFile.mockReturnValue({
			items: [itemRow],
		});
		mockPortAndAirport.findUnique.mockResolvedValue({ id: 'existing' });

		const result = await service.upload({
			buffer: Buffer.from('test'),
		} as Express.Multer.File);

		expect(result.created).toBe(0);
		expect(result.updated).toBe(1);
	});

	it('handles multiple items with mixed create/update', async () => {
		const secondItem = {
			type: 'AIRPORT',
			code: 'OMDQM',
			name: 'Port of Duqm',
			city: 'Duqm',
			country: 'Oman',
		};
		mockParseService.parseFile.mockReturnValue({
			items: [itemRow, secondItem],
		});
		mockPortAndAirport.findUnique
			.mockResolvedValueOnce(null)
			.mockResolvedValueOnce({ id: 'existing' });

		const result = await service.upload({
			buffer: Buffer.from('test'),
		} as Express.Multer.File);

		expect(result.created).toBe(1);
		expect(result.updated).toBe(1);
	});
});
