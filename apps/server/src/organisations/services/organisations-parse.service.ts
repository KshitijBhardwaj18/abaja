import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ORGANISATIONS_IMPORT_HEADERS } from '@repo/constants';
import type {
	ParsedOrganisationRow,
	ParsedOrganisationsOutput,
	RawOrganisationRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class OrganisationsParseService {
	private readonly logger = new Logger(OrganisationsParseService.name);

	private readSheet<T>(buffer: Buffer): T[] {
		let workbook: XLSX.WorkBook;
		try {
			workbook = XLSX.read(buffer, { type: 'buffer' });
		} catch {
			throw new BadRequestException('Invalid file format or corrupted file.');
		}

		const sheetName = workbook.SheetNames[0];
		if (!sheetName) throw new BadRequestException('File contains no sheets.');

		const worksheet = workbook.Sheets[sheetName];
		if (!worksheet)
			throw new BadRequestException(`Worksheet '${sheetName}' not found.`);

		const rows: T[] = XLSX.utils.sheet_to_json(worksheet, {
			header: 0,
			raw: false,
			defval: null,
		});

		if (!rows || rows.length === 0)
			throw new BadRequestException('File is empty or contains no data rows.');

		return rows;
	}

	parseOrganisations(buffer: Buffer): ParsedOrganisationsOutput {
		const rows = this.readSheet<RawOrganisationRow>(buffer);
		this.validateHeaders(
			rows[0],
			ORGANISATIONS_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedOrganisationRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const code = row.Code;
			const name = row.Organisation;

			if (!code || typeof code !== 'string' || code.trim() === '') {
				errors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}
			if (!name || typeof name !== 'string' || name.trim() === '') {
				errors.push(`Row ${rowIndex}: Organisation is empty`);
				continue;
			}

			parsed.push({
				code: code.trim(),
				name: name.trim(),
				isoFormNumber:
					row['ISO Form'] && typeof row['ISO Form'] === 'string'
						? row['ISO Form'].trim()
						: undefined,
				address:
					row.Address && typeof row.Address === 'string'
						? row.Address.trim()
						: undefined,
				isActive: !(
					row.Status &&
					typeof row.Status === 'string' &&
					row.Status.trim().toUpperCase() === 'INACTIVE'
				),
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} organisations.`);
		return { organisations: parsed };
	}

	private validateHeaders(
		firstRow: Record<string, unknown> | undefined,
		required: string[]
	): void {
		if (!firstRow)
			throw new BadRequestException('File is empty or has no headers.');
		const actual = Object.keys(firstRow);
		const missing = required.filter((h) => !actual.includes(h));
		if (missing.length > 0) {
			throw new BadRequestException(
				`Missing required columns: ${missing.join(', ')}. Expected: ${required.join(', ')}`
			);
		}
	}

	private throwIfErrors(errors: string[]): void {
		if (errors.length > 0) {
			this.logger.error(`Validation errors: ${errors.join('; ')}`);
			throw new BadRequestException(
				`Please fix these errors in your file:\n${errors.join('\n')}`
			);
		}
	}
}
