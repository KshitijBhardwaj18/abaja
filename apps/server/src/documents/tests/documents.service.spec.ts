import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from 'src/aws/services/s3.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { DocumentsService } from '../services/documents.service';

describe('DocumentsService', () => {
	let service: DocumentsService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				DocumentsService,
				{
					provide: PrismaService,
					useValue: {
						documents: {
							findMany: jest.fn(),
							findUnique: jest.fn(),
							create: jest.fn(),
							update: jest.fn(),
							delete: jest.fn(),
						},
						documentAttachment: {
							create: jest.fn(),
							deleteMany: jest.fn(),
						},
					},
				},
				{
					provide: S3Service,
					useValue: {
						uploadFile: jest.fn(),
						deleteFile: jest.fn(),
					},
				},
			],
		}).compile();

		service = module.get<DocumentsService>(DocumentsService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
