import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { AIRLINE_IMPORT_HEADERS } from '@repo/constants';
import type {
	ParsedAirlineRow,
	ParsedAirlinesOutput,
	RawAirlineRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class AirlinesParseService {
	private readonly logger = new Logger(AirlinesParseService.name);

	parsefile(buffer: Buffer): ParsedAirlinesOutput {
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

		const rows: RawAirlineRow[] = XLSX.utils.sheet_to_json(worksheet, {
			header: 0,
			raw: false,
			defval: null,
		});

		if (!rows || rows.length === 0) {
			throw new BadRequestException('File is empty or contains no data rows.');
		}

		this.validateHeaders(rows[0]);

		const parsed: ParsedAirlineRow[] = [];
		const errors: string[] = [];

		for (const [index, row] of rows.entries()) {
			const rowIndex = index + 2;

			const codeRaw = row.Code;
			const nameRaw = row.Airline;
			const countryRaw = row.Country;

			if (!codeRaw || typeof codeRaw !== 'string' || codeRaw.trim() === '') {
				errors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}

			if (!nameRaw || typeof nameRaw !== 'string' || nameRaw.trim() === '') {
				errors.push(`Row ${rowIndex}: Airline is empty`);
				continue;
			}

			const country =
				countryRaw && typeof countryRaw === 'string' ? countryRaw.trim() : '';

			parsed.push({
				code: codeRaw.trim(),
				name: nameRaw.trim(),
				country,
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

		this.logger.log(`Parsed ${parsed.length} airlines.`);
		return { airlines: parsed };
	}

	private validateHeaders(firstRow: RawAirlineRow | undefined): void {
		if (!firstRow) {
			throw new BadRequestException('File is empty or has no headers.');
		}

		const actual = Object.keys(firstRow);
		const missing = AIRLINE_IMPORT_HEADERS.filter((h) => !actual.includes(h));

		if (missing.length > 0) {
			throw new BadRequestException(
				`Missing required columns: ${missing.join(', ')}. Expected: ${AIRLINE_IMPORT_HEADERS.join(', ')}`
			);
		}
	}
}
