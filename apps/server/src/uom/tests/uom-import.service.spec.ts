import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { UomImportService } from '../services/uom-import.service';
import { UomParseService } from '../services/uom-parse.service';

describe('UomImportService', () => {
	let service: UomImportService;

	const mockPrisma = {
		uom: {
			findMany: jest.fn(),
		},
		$transaction: jest.fn(),
	};

	const mockUomParseService = {
		parseUomsFile: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UomImportService,
				{ provide: PrismaService, useValue: mockPrisma },
				{ provide: UomParseService, useValue: mockUomParseService },
			],
		}).compile();

		service = module.get<UomImportService>(UomImportService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('uploadUoms', () => {
		const file = { buffer: Buffer.from('x') } as Express.Multer.File;
		const uomRow = {
			uom: 'PCS',
			uomDesc: 'Pieces',
			uomClass: 'Quantity',
			uomClassDesc: 'Quantity Measurement',
		};

		it('creates new UOMs when they do not exist', async () => {
			mockUomParseService.parseUomsFile.mockReturnValue({ uoms: [uomRow] });
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						uom: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						uom: {
							findUnique: jest.fn().mockResolvedValue(null),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadUoms(file);

			expect(result.created).toBe(1);
			expect(result.updated).toBe(0);
			expect(result.success).toBe(true);
		});

		it('updates existing UOMs', async () => {
			mockUomParseService.parseUomsFile.mockReturnValue({ uoms: [uomRow] });
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						uom: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						uom: {
							findUnique: jest.fn().mockResolvedValue({ id: 'existing-1' }),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadUoms(file);

			expect(result.created).toBe(0);
			expect(result.updated).toBe(1);
		});

		it('handles mixed creates and updates', async () => {
			const uomRow2 = {
				uom: 'KG',
				uomDesc: 'Kilogram',
				uomClass: 'Weight',
				uomClassDesc: 'Weight Measurement',
			};
			mockUomParseService.parseUomsFile.mockReturnValue({
				uoms: [uomRow, uomRow2],
			});

			let callCount = 0;
			mockPrisma.$transaction.mockImplementation(
				async (
					cb: (tx: {
						uom: {
							findUnique: jest.Mock;
							upsert: jest.Mock;
						};
					}) => Promise<unknown>
				) => {
					const tx = {
						uom: {
							findUnique: jest.fn().mockImplementation(() => {
								callCount++;
								return callCount === 1
									? Promise.resolve(null)
									: Promise.resolve({ id: 'existing-2' });
							}),
							upsert: jest.fn().mockResolvedValue({}),
						},
					};
					return cb(tx);
				}
			);

			const result = await service.uploadUoms(file);

			expect(result.created).toBe(1);
			expect(result.updated).toBe(1);
		});
	});
});
