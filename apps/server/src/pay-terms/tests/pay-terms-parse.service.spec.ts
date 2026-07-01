import { BadRequestException } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import * as XLSX from 'xlsx';
import { PayTermsParseService } from '../services/pay-terms-parse.service';

function buildXlsx(rows: Record<string, string>[]): Buffer {
	const ws = XLSX.utils.json_to_sheet(rows);
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
	return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

describe('PayTermsParseService', () => {
	let service: PayTermsParseService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [PayTermsParseService],
		}).compile();

		service = module.get<PayTermsParseService>(PayTermsParseService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('parses valid rows', () => {
		const buffer = buildXlsx([
			{ Code: 'T-30', Description: '30 days net' },
			{ Code: 'T-60', Description: '60 days net' },
		]);

		const result = service.parsefile(buffer);

		expect(result.payTerms).toHaveLength(2);
		expect(result.payTerms[0]).toEqual({
			code: 'T-30',
			description: '30 days net',
		});
	});

	it('throws on missing Code column', () => {
		const buffer = buildXlsx([{ Description: '30 days' }]);

		expect(() => service.parsefile(buffer)).toThrow(BadRequestException);
	});

	it('throws on empty Code value', () => {
		const buffer = buildXlsx([{ Code: '', Description: '30 days' }]);

		expect(() => service.parsefile(buffer)).toThrow(BadRequestException);
	});

	it('throws on empty Description', () => {
		const buffer = buildXlsx([{ Code: 'T-30', Description: '' }]);

		expect(() => service.parsefile(buffer)).toThrow(BadRequestException);
	});

	it('throws on corrupted file', () => {
		const buffer = Buffer.from('not a valid xlsx');

		expect(() => service.parsefile(buffer)).toThrow(BadRequestException);
	});

	it('throws on empty file', () => {
		const ws = XLSX.utils.aoa_to_sheet([]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		expect(() => service.parsefile(buffer)).toThrow(BadRequestException);
	});
});
