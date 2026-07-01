import { BadRequestException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { PortsAndAirportsParseService } from '../services/ports-and-airports-parse.service';

function createExcelBuffer(rows: Record<string, unknown>[]): Buffer {
	const wb = XLSX.utils.book_new();
	const ws = XLSX.utils.json_to_sheet(rows);
	XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
	return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

describe('PortsAndAirportsParseService', () => {
	let service: PortsAndAirportsParseService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [PortsAndAirportsParseService],
		}).compile();

		service = module.get<PortsAndAirportsParseService>(
			PortsAndAirportsParseService
		);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('parses valid rows', () => {
		const buffer = createExcelBuffer([
			{
				Code: 'OMMCT',
				Name: 'Port Sultan Qaboos',
				Type: 'PORT',
				City: 'Muscat',
				Country: 'Oman',
			},
		]);

		const result = service.parseFile(buffer);

		expect(result.items).toHaveLength(1);
		expect(result.items[0]).toEqual({
			type: 'PORT',
			code: 'OMMCT',
			name: 'Port Sultan Qaboos',
			city: 'Muscat',
			country: 'Oman',
		});
	});

	it('trims and uppercases code and type', () => {
		const buffer = createExcelBuffer([
			{
				Code: '  aejea  ',
				Name: 'Jebel Ali Port',
				Type: '  port  ',
				City: null,
				Country: null,
			},
		]);
		const result = service.parseFile(buffer);
		expect(result.items[0].code).toBe('AEJEA');
		expect(result.items[0].type).toBe('PORT');
	});

	it('throws on invalid file', () => {
		const spy = jest.spyOn(XLSX, 'read').mockImplementation(() => {
			throw new Error('corrupt');
		});

		expect(() => service.parseFile(Buffer.from('test'))).toThrow(
			BadRequestException
		);
		spy.mockRestore();
	});

	it('throws when workbook has no sheets', () => {
		const spy = jest.spyOn(XLSX, 'read').mockReturnValue({
			SheetNames: [],
			Sheets: {},
		} as unknown as XLSX.WorkBook);

		expect(() => service.parseFile(Buffer.from('test'))).toThrow(
			BadRequestException
		);
		spy.mockRestore();
	});

	it('throws when worksheet is missing', () => {
		const spy = jest.spyOn(XLSX, 'read').mockReturnValue({
			SheetNames: ['Sheet1'],
			Sheets: {},
		} as unknown as XLSX.WorkBook);

		expect(() => service.parseFile(Buffer.from('test'))).toThrow(
			BadRequestException
		);
		spy.mockRestore();
	});

	it('throws on empty file', () => {
		const buffer = createExcelBuffer([]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});

	it('throws on missing headers', () => {
		const buffer = createExcelBuffer([{ Wrong: 'data' }]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});

	it('throws when firstRow is undefined in validateHeaders', () => {
		const readSpy = jest.spyOn(XLSX, 'read').mockReturnValue({
			SheetNames: ['Sheet1'],
			Sheets: {
				Sheet1: {},
			},
		} as unknown as XLSX.WorkBook);
		const jsonSpy = jest
			.spyOn(XLSX.utils, 'sheet_to_json')
			.mockReturnValue([undefined]);

		expect(() => service.parseFile(Buffer.from('test'))).toThrow(
			BadRequestException
		);
		readSpy.mockRestore();
		jsonSpy.mockRestore();
	});

	it('throws on empty Code', () => {
		const buffer = createExcelBuffer([
			{ Code: '', Name: 'Test', Type: 'PORT', City: null, Country: null },
		]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});

	it('throws on empty Name', () => {
		const buffer = createExcelBuffer([
			{
				Code: 'TEST',
				Name: '',
				Type: 'PORT',
				City: null,
				Country: null,
			},
		]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});

	it('throws on empty Type', () => {
		const buffer = createExcelBuffer([
			{
				Code: 'TEST',
				Name: 'Test',
				Type: '',
				City: null,
				Country: null,
			},
		]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});

	it('throws on invalid Type', () => {
		const buffer = createExcelBuffer([
			{
				Code: 'TEST',
				Name: 'Test',
				Type: 'TRAIN',
				City: null,
				Country: null,
			},
		]);
		expect(() => service.parseFile(buffer)).toThrow(BadRequestException);
	});
});
