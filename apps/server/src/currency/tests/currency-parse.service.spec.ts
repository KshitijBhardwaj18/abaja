import { BadRequestException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { CurrencyParseService } from '../services/currency-parse.service';

const buildBuffer = (rows: Record<string, string | null>[]): Buffer => {
	const ws = XLSX.utils.json_to_sheet(rows);
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
	return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
};

const validRow = {
	'ISO Currency Code': 'OMR',
	'Numeric ISO Currency Code': '512',
	'Currency Symbol': 'ر.ع.',
	'Currency Desc.': 'Omani Rial',
};

describe('CurrencyParseService', () => {
	let service: CurrencyParseService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [CurrencyParseService],
		}).compile();

		service = module.get<CurrencyParseService>(CurrencyParseService);
		jest.clearAllMocks();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('parseCurrenciesFile', () => {
		it('parses a valid file and returns currencies', () => {
			const buffer = buildBuffer([validRow]);
			const result = service.parseCurrenciesFile(buffer);

			expect(result.currencies).toHaveLength(1);
			expect(result.currencies[0]).toEqual({
				isoCode: 'OMR',
				numericIsoCode: '512',
				currencyName: 'Omani Rial',
				countryOrRegion: null,
				symbol: 'ر.ع.',
			});
		});

		it('parses multiple rows correctly', () => {
			const buffer = buildBuffer([
				validRow,
				{
					'ISO Currency Code': 'USD',
					'Numeric ISO Currency Code': '840',
					'Currency Symbol': '$',
					'Currency Desc.': 'US Dollar',
				},
			]);
			const result = service.parseCurrenciesFile(buffer);
			expect(result.currencies).toHaveLength(2);
		});

		it('handles optional fields being null', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': 'OMR',
					'Numeric ISO Currency Code': null,
					'Currency Symbol': null,
					'Currency Desc.': 'Omani Rial',
				},
			]);
			const result = service.parseCurrenciesFile(buffer);
			expect(result.currencies[0].numericIsoCode).toBeNull();
			expect(result.currencies[0].symbol).toBeNull();
		});

		it('trims whitespace from fields', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': '  OMR  ',
					'Numeric ISO Currency Code': '  512  ',
					'Currency Symbol': '  ر.ع.  ',
					'Currency Desc.': '  Omani Rial  ',
				},
			]);
			const result = service.parseCurrenciesFile(buffer);
			expect(result.currencies[0].isoCode).toBe('OMR');
			expect(result.currencies[0].currencyName).toBe('Omani Rial');
		});

		it('throws BadRequestException for invalid buffer', () => {
			jest.spyOn(XLSX, 'read').mockImplementationOnce(() => {
				throw new Error('parse error');
			});
			expect(() => service.parseCurrenciesFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when ISO Currency Code is empty', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': '',
					'Numeric ISO Currency Code': '512',
					'Currency Symbol': 'ر.ع.',
					'Currency Desc.': 'Omani Rial',
				},
			]);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException for invalid ISO currency code', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': 'XYZ',
					'Numeric ISO Currency Code': null,
					'Currency Symbol': null,
					'Currency Desc.': 'Fake Currency',
				},
			]);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});

		it('accepts lowercase iso code and normalizes to uppercase', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': 'omr',
					'Numeric ISO Currency Code': '512',
					'Currency Symbol': 'ر.ع.',
					'Currency Desc.': 'Omani Rial',
				},
			]);
			const result = service.parseCurrenciesFile(buffer);
			expect(result.currencies[0].isoCode).toBe('OMR');
		});

		it('throws BadRequestException when Currency Desc. is empty', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': 'OMR',
					'Numeric ISO Currency Code': '512',
					'Currency Symbol': 'ر.ع.',
					'Currency Desc.': '',
				},
			]);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when required column headers are missing', () => {
			const ws = XLSX.utils.json_to_sheet([{ 'Wrong Header': 'value' }]);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
			const buffer = Buffer.from(
				XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
			);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException for empty file', () => {
			const ws = XLSX.utils.aoa_to_sheet([]);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
			const buffer = Buffer.from(
				XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
			);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when workbook has no sheets', () => {
			jest
				.spyOn(XLSX, 'read')
				.mockReturnValueOnce({ SheetNames: [], Sheets: {} } as XLSX.WorkBook);
			expect(() => service.parseCurrenciesFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when worksheet is not found', () => {
			jest.spyOn(XLSX, 'read').mockReturnValueOnce({
				SheetNames: ['Sheet1'],
				Sheets: {},
			} as XLSX.WorkBook);
			expect(() => service.parseCurrenciesFile(Buffer.alloc(0))).toThrow(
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
			expect(() => service.parseCurrenciesFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when no valid currencies and no row errors', () => {
			jest.spyOn(XLSX, 'read').mockReturnValueOnce({
				SheetNames: ['Sheet1'],
				Sheets: { Sheet1: {} as XLSX.WorkSheet },
			} as XLSX.WorkBook);
			const fakeRows: any = [
				{
					'ISO Currency Code': 'OMR',
					'Numeric ISO Currency Code': null,
					'Currency Symbol': null,
					'Currency Desc.': 'Omani Rial',
				},
			];
			fakeRows[Symbol.iterator] = function* () {};
			jest.spyOn(XLSX.utils, 'sheet_to_json').mockReturnValueOnce(fakeRows);
			expect(() => service.parseCurrenciesFile(Buffer.alloc(0))).toThrow(
				BadRequestException
			);
		});

		it('throws BadRequestException when all rows have errors', () => {
			const buffer = buildBuffer([
				{
					'ISO Currency Code': '',
					'Numeric ISO Currency Code': null,
					'Currency Symbol': null,
					'Currency Desc.': '',
				},
				{
					'ISO Currency Code': '',
					'Numeric ISO Currency Code': null,
					'Currency Symbol': null,
					'Currency Desc.': 'Omani Rial',
				},
			]);
			expect(() => service.parseCurrenciesFile(buffer)).toThrow(
				BadRequestException
			);
		});
	});
});
