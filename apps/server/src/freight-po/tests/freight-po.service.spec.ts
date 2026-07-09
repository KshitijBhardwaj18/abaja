import { Test, type TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { FreightPoService } from '../services/freight-po.service';

describe('FreightPoService', () => {
	let service: FreightPoService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				FreightPoService,
				{
					provide: PrismaService,
					useValue: {},
				},
			],
		}).compile();

		service = module.get<FreightPoService>(FreightPoService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
