import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { CURRENCY_IMPORT_HEADERS, ISO_4217_CODES } from '@repo/constants';
import type {
	ParsedCurrenciesOutput,
	ParsedCurrencyRow,
	RawCurrencyRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class CurrencyParseService {
	private readonly logger = new Logger(CurrencyParseService.name);

	public parseCurrenciesFile(buffer: Buffer): ParsedCurrenciesOutput {
		this.logger.log('Starting Currency file parsing...');

		let workbook: XLSX.WorkBook;
		try {
			workbook = XLSX.read(buffer, { type: 'buffer' });
		} catch (_e) {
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

		const excelRows: RawCurrencyRow[] = XLSX.utils.sheet_to_json(worksheet, {
			header: 0,
			raw: false,
			defval: null,
		});

		if (!excelRows || excelRows.length === 0) {
			throw new BadRequestException('File is empty or contains no data rows.');
		}

		this.validateHeaders(excelRows[0]);

		const parsedCurrencies: ParsedCurrencyRow[] = [];
		const rowErrors: string[] = [];
		let rowIndex = 1;

		for (const row of excelRows) {
			rowIndex++;

			const isoCodeRaw = row['ISO Currency Code'];
			const numericIsoCodeRaw = row['Numeric ISO Currency Code'];
			const symbolRaw = row['Currency Symbol'];
			const currencyNameRaw = row['Currency Name'] ?? row['Currency Desc.'];

			if (
				!isoCodeRaw ||
				typeof isoCodeRaw !== 'string' ||
				isoCodeRaw.trim() === ''
			) {
				rowErrors.push(`Row ${rowIndex}: ISO Currency Code is empty`);
				continue;
			}

			const isoCode = isoCodeRaw.trim().toUpperCase();

			if (!ISO_4217_CODES.has(isoCode)) {
				rowErrors.push(
					`Row ${rowIndex}: "${isoCode}" is not a valid ISO 4217 currency code`
				);
				continue;
			}

			if (
				!currencyNameRaw ||
				typeof currencyNameRaw !== 'string' ||
				currencyNameRaw.trim() === ''
			) {
				rowErrors.push(`Row ${rowIndex}: Currency Name is empty`);
				continue;
			}

			parsedCurrencies.push({
				isoCode: isoCode,
				numericIsoCode:
					numericIsoCodeRaw && typeof numericIsoCodeRaw === 'string'
						? numericIsoCodeRaw.trim()
						: null,
				currencyName: currencyNameRaw.trim(),
				countryOrRegion: null,
				symbol:
					symbolRaw && typeof symbolRaw === 'string' ? symbolRaw.trim() : null,
			});
		}

		if (rowErrors.length > 0) {
			this.logger.error(`Found validation errors: ${rowErrors.join('; ')}`);
			throw new BadRequestException(
				`Please fix these errors in your file:\n${rowErrors.join('\n')}`
			);
		}

		if (parsedCurrencies.length === 0) {
			throw new BadRequestException(
				'No valid data found. Please check that your file has the required columns and valid data.'
			);
		}

		this.logger.log(
			`Successfully parsed ${parsedCurrencies.length} currencies.`
		);
		return { currencies: parsedCurrencies };
	}

	private validateHeaders(firstRow: RawCurrencyRow | undefined): void {
		if (!firstRow) {
			throw new BadRequestException('File is empty or has no headers.');
		}

		const actualHeaders = Object.keys(firstRow);
		const missingHeaders = CURRENCY_IMPORT_HEADERS.filter(
			(header) => !actualHeaders.includes(header)
		);

		if (missingHeaders.length > 0) {
			this.logger.error(
				`Missing required headers: ${missingHeaders.join(', ')}`
			);
			throw new BadRequestException(
				`Missing required columns in your file: ${missingHeaders.join(', ')}. ` +
					`Please add these columns: ${CURRENCY_IMPORT_HEADERS.join(', ')}`
			);
		}
	}
}
