import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { SITES_REQUIRED_IMPORT_HEADERS } from '@repo/constants';
import * as XLSX from 'xlsx';

interface RawSiteRow {
	'Site Code'?: string;
	'Site Name'?: string;
	'Org Code'?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedSiteRow {
	siteCode?: string;
	siteName: string;
	orgCode: string;
}

export interface ParsedSitesOutput {
	sites: ParsedSiteRow[];
}

@Injectable()
export class SitesParseService {
	private readonly logger = new Logger(SitesParseService.name);

	parseSites(buffer: Buffer): ParsedSitesOutput {
		const rows = this.readSheet<RawSiteRow>(buffer);
		this.validateHeaders(
			rows[0],
			SITES_REQUIRED_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedSiteRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const siteName = row['Site Name'];
			const orgCode = row['Org Code'];

			if (!siteName || typeof siteName !== 'string' || siteName.trim() === '') {
				errors.push(`Row ${rowIndex}: Site Name is empty`);
				continue;
			}

			if (!orgCode || typeof orgCode !== 'string' || orgCode.trim() === '') {
				errors.push(`Row ${rowIndex}: Org Code is empty`);
				continue;
			}

			const siteCode =
				row['Site Code'] &&
				typeof row['Site Code'] === 'string' &&
				row['Site Code'].trim() !== ''
					? row['Site Code'].trim()
					: undefined;

			parsed.push({
				siteCode,
				siteName: siteName.trim(),
				orgCode: orgCode.trim(),
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} site rows.`);
		return { sites: parsed };
	}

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
