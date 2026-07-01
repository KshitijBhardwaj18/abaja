import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PoService } from '../services/po.service';

describe('PoService', () => {
	let service: PoService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PoService,
				{
					provide: PrismaService,
					useValue: {},
				},
			],
		}).compile();

		service = module.get<PoService>(PoService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
