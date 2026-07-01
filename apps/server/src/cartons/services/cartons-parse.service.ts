import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { CARTONS_IMPORT_HEADERS } from '@repo/constants';
import type {
	ParsedCartonRow,
	ParsedCartonsOutput,
	RawCartonRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class CartonsParseService {
	private readonly logger = new Logger(CartonsParseService.name);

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

	parseCartons(buffer: Buffer): ParsedCartonsOutput {
		const rows = this.readSheet<RawCartonRow>(buffer);
		this.validateHeaders(
			rows[0],
			CARTONS_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedCartonRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const code = row['Code'];
			const orgCode = row['Organisation Code'];

			if (!code || typeof code !== 'string' || code.trim() === '') {
				errors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}
			if (!orgCode || typeof orgCode !== 'string' || orgCode.trim() === '') {
				errors.push(`Row ${rowIndex}: Organisation Code is empty`);
				continue;
			}

			const numericFields: Array<{
				label: string;
				raw: string | number | null | undefined;
			}> = [
				{ label: 'Ply Count', raw: row['Ply Count'] },
				{ label: 'GSM', raw: row['GSM'] },
				{ label: 'Length (mm)', raw: row['Length (mm)'] },
				{ label: 'Width (mm)', raw: row['Width (mm)'] },
				{ label: 'Height (mm)', raw: row['Height (mm)'] },
			];

			let hasNumericError = false;
			for (const { label, raw } of numericFields) {
				if (raw != null && this.toNum(raw) === undefined) {
					errors.push(`Row ${rowIndex}: ${label} must be a valid number`);
					hasNumericError = true;
				}
			}
			if (hasNumericError) continue;

			parsed.push({
				code: code.trim(),
				name:
					row['Name'] && typeof row['Name'] === 'string'
						? row['Name'].trim()
						: undefined,
				organisationCode: orgCode.trim(),
				categoryCode:
					row['Category Code'] && typeof row['Category Code'] === 'string'
						? row['Category Code'].trim()
						: undefined,
				description:
					row['Description'] && typeof row['Description'] === 'string'
						? row['Description'].trim()
						: undefined,
				boxType:
					row['Box Type'] && typeof row['Box Type'] === 'string'
						? row['Box Type'].trim()
						: undefined,
				topLiner:
					row['Top Liner'] && typeof row['Top Liner'] === 'string'
						? row['Top Liner'].trim()
						: undefined,
				fluteType:
					row['Flute Type'] && typeof row['Flute Type'] === 'string'
						? row['Flute Type'].trim()
						: undefined,
				plyCount: this.toNum(row['Ply Count']),
				printFinish:
					row['Print Finish'] && typeof row['Print Finish'] === 'string'
						? row['Print Finish'].trim()
						: undefined,
				gsm: this.toNum(row['GSM']),
				lengthMm: this.toNum(row['Length (mm)']),
				widthMm: this.toNum(row['Width (mm)']),
				heightMm: this.toNum(row['Height (mm)']),
				uom:
					row['UOM'] && typeof row['UOM'] === 'string'
						? row['UOM'].trim()
						: undefined,
				status:
					row['Status'] &&
					typeof row['Status'] === 'string' &&
					row['Status'].trim().toUpperCase() === 'INACTIVE'
						? 'INACTIVE'
						: 'ACTIVE',
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} cartons.`);
		return { cartons: parsed };
	}

	private toNum(v: string | number | null | undefined): number | undefined {
		if (v == null) return undefined;
		const n = Number(v);
		return Number.isNaN(n) ? undefined : Math.round(n);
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
