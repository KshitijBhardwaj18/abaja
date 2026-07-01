import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { PayTermsImportService } from '../services/pay-terms-import.service';
import { PayTermsParseService } from '../services/pay-terms-parse.service';

describe('PayTermsImportService', () => {
	let service: PayTermsImportService;

	const mockPayTerm = {
		findUnique: jest.fn(),
		upsert: jest.fn(),
	};

	const mockPrisma = {
		payTerm: mockPayTerm,
		$transaction: jest.fn((cb: (tx: unknown) => Promise<void>) =>
			cb({ payTerm: mockPayTerm })
		),
	};

	const mockParseService = {
		parsefile: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PayTermsImportService,
				{ provide: PrismaService, useValue: mockPrisma },
				{ provide: PayTermsParseService, useValue: mockParseService },
			],
		}).compile();

		service = module.get<PayTermsImportService>(PayTermsImportService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('creates new and updates existing pay terms', async () => {
		mockParseService.parsefile.mockReturnValue({
			payTerms: [
				{ code: 'T-30', description: '30 days' },
				{ code: 'T-60', description: '60 days' },
			],
		});

		mockPayTerm.findUnique
			.mockResolvedValueOnce(null)
			.mockResolvedValueOnce({ id: 'existing' });
		mockPayTerm.upsert.mockResolvedValue({});

		const result = await service.upload({
			buffer: Buffer.from(''),
		} as Express.Multer.File);

		expect(result.created).toBe(1);
		expect(result.updated).toBe(1);
		expect(result.success).toBe(true);
	});
});
