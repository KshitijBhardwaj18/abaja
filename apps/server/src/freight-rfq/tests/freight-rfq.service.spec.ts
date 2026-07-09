import { Test, TestingModule } from '@nestjs/testing';
import { FreightRfqService } from '../services/freight-rfq.service';

describe('FreightRfqService', () => {
	let service: FreightRfqService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [FreightRfqService],
		}).compile();

		service = module.get<FreightRfqService>(FreightRfqService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
