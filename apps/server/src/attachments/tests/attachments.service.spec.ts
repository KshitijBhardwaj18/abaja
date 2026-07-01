import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from 'src/aws/services/s3.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AttachmentsService } from '../services/attachments.service';

describe('AttachmentsService', () => {
	let service: AttachmentsService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				AttachmentsService,
				{ provide: PrismaService, useValue: {} },
				{ provide: S3Service, useValue: {} },
			],
		}).compile();

		service = module.get<AttachmentsService>(AttachmentsService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
