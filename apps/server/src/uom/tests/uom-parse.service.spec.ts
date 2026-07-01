import { BadRequestException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { UomParseService } from '../services/uom-parse.service';

const buildBuffer = (rows: Record<string, string | null>[]): Buffer => {
	const ws = XLSX.utils.json_to_sheet(rows);
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
	return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
};

const validRow = {
	UOM: 'PCS',
	'UOM Desc.': 'Pieces',
	'UOM Class': 'Quantity',
	'UOM Class Desc.': 'Quantity Measurement',
};

describe('UomParseService', () => {
	let service: UomParseService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [UomParseService],
		}).compile();

		service = module.get<UomParseService>(UomParseService);
		jest.clearAllMocks();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('parseUomsFile', () => {
		it('parses a valid file and returns UOMs', () => {
			const buffer = buildBuffer([validRow]);
			const result = service.parseUomsFile(buffer);

			expect(result.uoms).toHaveLength(1);
			expect(result.uoms[0]).toEqual({
				uom: 'PCS',
				uomDesc: 'Pieces',
				uomClass: 'Quantity',
				uomClassDesc: 'Quantity Measurement',
			});
		});

		it('parses multiple rows correctly', () => {
			const buffer = buildBuffer([
				validRow,
				{
					UOM: 'KG',
					'UOM Desc.': 'Kilogram',
					'UOM Class': 'Weight',
					'UOM Class Desc.': 'Weight Measurement',
				},
			]);
			const result = service.parseUomsFile(buffer);
			expect(result.uoms).toHaveLength(2);
		});

		it('handles optional fields being null', () => {
			const buffer = buildBuffer([
				{
					UOM: 'PCS',
					'UOM Desc.': 'Pieces',
					'UOM Class': null,
					'UOM Class Desc.': null,
				},
			]);
			const result = service.parseUomsFile(buffer);
			expect(result.uoms[0].uomClass).toBeNull();
			expect(result.uoms[0].uomClassDesc).toBeNull();
		});

		it('trims whitespace from fields', () => {
			const buffer = buildBuffer([
				{
					UOM: '  PCS  ',
					'UOM Desc.': '  Pieces  ',
					'UOM Class': '  Quantity  ',
					'UOM Class Desc.': '  Quantity Measurement  ',
				},
			]);
			const result = service.parseUomsFile(buffer);
			expect(result.uoms[0].uom).toBe('PCS');
			expect(result.uoms[0].uomDesc).toBe('Pieces');
		});

		it('throws BadRequestException for invalid buffer', () => {
			jest.spyOn(XLSX, 'read').mockImplementationOnce(() => {
				throw new Error('parse error');
			});
			expect(() => service.parseUomsFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when UOM is missing', () => {
			const buffer = buildBuffer([
				{
					UOM: '',
					'UOM Desc.': 'Pieces',
					'UOM Class': 'Quantity',
					'UOM Class Desc.': 'Quantity Measurement',
				},
			]);
			expect(() => service.parseUomsFile(buffer)).toThrow(BadRequestException);
		});

		it('throws BadRequestException when UOM Desc. is missing', () => {
			const buffer = buildBuffer([
				{
					UOM: 'PCS',
					'UOM Desc.': '',
					'UOM Class': 'Quantity',
					'UOM Class Desc.': 'Quantity Measurement',
				},
			]);
			expect(() => service.parseUomsFile(buffer)).toThrow(BadRequestException);
		});

		it('throws BadRequestException when required column headers are missing', () => {
			const ws = XLSX.utils.json_to_sheet([{ 'Wrong Header': 'value' }]);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
			const buffer = Buffer.from(
				XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
			);
			expect(() => service.parseUomsFile(buffer)).toThrow(BadRequestException);
		});

		it('throws BadRequestException for empty file', () => {
			const ws = XLSX.utils.json_to_sheet([]);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
			const buffer = Buffer.from(
				XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
			);
			expect(() => service.parseUomsFile(buffer)).toThrow(BadRequestException);
		});

		it('throws BadRequestException when workbook has no sheets', () => {
			jest
				.spyOn(XLSX, 'read')
				.mockReturnValueOnce({ SheetNames: [], Sheets: {} } as XLSX.WorkBook);
			expect(() => service.parseUomsFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when worksheet is not found', () => {
			jest.spyOn(XLSX, 'read').mockReturnValueOnce({
				SheetNames: ['Sheet1'],
				Sheets: {},
			} as XLSX.WorkBook);
			expect(() => service.parseUomsFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when first row is undefined', () => {
			jest.spyOn(XLSX, 'read').mockReturnValueOnce({
				SheetNames: ['Sheet1'],
				Sheets: { Sheet1: {} as XLSX.WorkSheet },
			} as XLSX.WorkBook);
			jest
				.spyOn(XLSX.utils, 'sheet_to_json')
				.mockReturnValueOnce([undefined] as any);
			expect(() => service.parseUomsFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when no valid UOMs and no row errors', () => {
			jest.spyOn(XLSX, 'read').mockReturnValueOnce({
				SheetNames: ['Sheet1'],
				Sheets: { Sheet1: {} as XLSX.WorkSheet },
			} as XLSX.WorkBook);
			const fakeRows: any = [
				{
					UOM: 'PCS',
					'UOM Desc.': 'Pieces',
					'UOM Class': null,
					'UOM Class Desc.': null,
				},
			];
			fakeRows[Symbol.iterator] = function* () {};
			jest.spyOn(XLSX.utils, 'sheet_to_json').mockReturnValueOnce(fakeRows);
			expect(() => service.parseUomsFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});
	});
});
