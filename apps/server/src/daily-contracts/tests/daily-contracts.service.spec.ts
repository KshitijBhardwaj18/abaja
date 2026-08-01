import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { DailyContractsService } from '../services/daily-contracts.service';
import { DailyContractsAuditService } from '../services/daily-contracts-audit.service';

describe('DailyContractsService', () => {
	let service: DailyContractsService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				DailyContractsService,
				{ provide: PrismaService, useValue: {} },
				{ provide: DailyContractsAuditService, useValue: {} },
			],
		}).compile();

		service = module.get<DailyContractsService>(DailyContractsService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
