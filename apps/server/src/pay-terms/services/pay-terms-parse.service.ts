import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PAY_TERMS_IMPORT_HEADERS } from '@repo/constants';
import type {
	ParsedPayTermRow,
	ParsedPayTermsOutput,
	RawPayTermRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class PayTermsParseService {
	private readonly logger = new Logger(PayTermsParseService.name);

	parsefile(buffer: Buffer): ParsedPayTermsOutput {
		let workbook: XLSX.WorkBook;
		try {
			workbook = XLSX.read(buffer, { type: 'buffer' });
		} catch {
			throw new BadRequestException('Invalid file format or corrupted file.');
		}

		const sheetName = workbook.SheetNames[0];
		if (!sheetName) {
			throw new BadRequestException('File contains no sheets.');
		}

		const worksheet = workbook.Sheets[sheetName];
		if (!worksheet) {
			throw new BadRequestException(`Worksheet '${sheetName}' not found.`);
		}

		const rows: RawPayTermRow[] = XLSX.utils.sheet_to_json(worksheet, {
			header: 0,
			raw: false,
			defval: null,
		});

		if (!rows || rows.length === 0) {
			throw new BadRequestException('File is empty or contains no data rows.');
		}

		this.validateHeaders(rows[0]);

		const parsed: ParsedPayTermRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const codeRaw = row.Code;
			const descRaw = row.Description;

			if (!codeRaw || typeof codeRaw !== 'string' || codeRaw.trim() === '') {
				errors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}

			if (!descRaw || typeof descRaw !== 'string' || descRaw.trim() === '') {
				errors.push(`Row ${rowIndex}: Description is empty`);
				continue;
			}

			parsed.push({
				code: codeRaw.trim(),
				description: descRaw.trim(),
			});
		}

		if (errors.length > 0) {
			this.logger.error(`Validation errors: ${errors.join('; ')}`);
			throw new BadRequestException(
				`Please fix these errors in your file:\n${errors.join('\n')}`
			);
		}

		if (parsed.length === 0) {
			throw new BadRequestException(
				'No valid data found. Please check that your file has the required columns and valid data.'
			);
		}

		this.logger.log(`Parsed ${parsed.length} payment terms.`);
		return { payTerms: parsed };
	}

	private validateHeaders(firstRow: RawPayTermRow | undefined): void {
		if (!firstRow) {
			throw new BadRequestException('File is empty or has no headers.');
		}

		const actual = Object.keys(firstRow);
		const missing = PAY_TERMS_IMPORT_HEADERS.filter((h) => !actual.includes(h));

		if (missing.length > 0) {
			throw new BadRequestException(
				`Missing required columns: ${missing.join(', ')}. Expected: ${PAY_TERMS_IMPORT_HEADERS.join(', ')}`
			);
		}
	}
}
