import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { BOX_LABELS_IMPORT_HEADERS } from '@repo/constants';
import type { ParsedBoxLabelRow } from '@repo/types';
import * as XLSX from 'xlsx';

export interface ParsedBoxLabelsOutput {
	boxLabels: ParsedBoxLabelRow[];
}

type RawBoxLabelRow = Record<string, string | number | null | undefined>;

@Injectable()
export class BoxLabelsParseService {
	private readonly logger = new Logger(BoxLabelsParseService.name);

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

	parseBoxLabels(buffer: Buffer): ParsedBoxLabelsOutput {
		const rows = this.readSheet<RawBoxLabelRow>(buffer);
		this.validateHeaders(
			rows[0],
			BOX_LABELS_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedBoxLabelRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const code = row.Code;
			const refNumber = row['Ref Number'];
			const description = row.Description;

			if (!code || typeof code !== 'string' || code.trim() === '') {
				errors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}
			if (
				!refNumber ||
				typeof refNumber !== 'string' ||
				refNumber.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Ref Number is empty`);
				continue;
			}
			if (
				!description ||
				typeof description !== 'string' ||
				description.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Description is empty`);
				continue;
			}

			const numericFields: Array<{
				label: string;
				raw: string | number | null | undefined;
			}> = [
				{ label: 'Size L', raw: row['Size L'] },
				{ label: 'Size B', raw: row['Size B'] },
				{ label: 'Size H', raw: row['Size H'] },
			];

			let hasNumericError = false;
			for (const { label, raw } of numericFields) {
				if (raw != null && raw !== '' && this.toNum(raw) === undefined) {
					errors.push(`Row ${rowIndex}: ${label} must be a valid number`);
					hasNumericError = true;
				}
			}
			if (hasNumericError) continue;

			parsed.push({
				code: code.trim(),
				refNumber: refNumber.trim(),
				description: description.trim(),
				sizeL:
					row['Size L'] != null && row['Size L'] !== ''
						? this.toNum(row['Size L'])
						: undefined,
				sizeB:
					row['Size B'] != null && row['Size B'] !== ''
						? this.toNum(row['Size B'])
						: undefined,
				sizeH:
					row['Size H'] != null && row['Size H'] !== ''
						? this.toNum(row['Size H'])
						: undefined,
				colour:
					row.Colour && typeof row.Colour === 'string'
						? row.Colour.trim()
						: undefined,
				board:
					row.Board && typeof row.Board === 'string'
						? row.Board.trim()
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

		this.logger.log(`Parsed ${parsed.length} box/labels.`);
		return { boxLabels: parsed };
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
