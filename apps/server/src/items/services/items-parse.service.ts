import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
	ITEMS_REQUIRED_IMPORT_HEADERS,
	SERVICES_REQUIRED_IMPORT_HEADERS,
} from '@repo/constants';
import type { ItemType as ItemTypeValue } from '@repo/db';
import { ItemTypeEnum } from '@repo/enums';
import type { ParsedItemRow, ParsedItemsOutput, RawItemRow } from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class ItemsParseService {
	private readonly logger = new Logger(ItemsParseService.name);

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

	parseItems(buffer: Buffer, type: ItemTypeValue): ParsedItemsOutput {
		const rows = this.readSheet<RawItemRow>(buffer);
		const requiredHeaders =
			type === ItemTypeEnum.ITEM
				? ITEMS_REQUIRED_IMPORT_HEADERS
				: SERVICES_REQUIRED_IMPORT_HEADERS;
		this.validateHeaders(rows[0], requiredHeaders as unknown as string[]);

		const parsed: ParsedItemRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const name = row.Name;
			const categoryCode = row['Category Code'];

			if (!name || typeof name !== 'string' || name.trim() === '') {
				errors.push(`Row ${rowIndex}: Name is empty`);
				continue;
			}
			if (
				!categoryCode ||
				typeof categoryCode !== 'string' ||
				categoryCode.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Category Code is empty`);
				continue;
			}

			const uom =
				row.UOM && typeof row.UOM === 'string' ? row.UOM.trim() : undefined;
			if (type === ItemTypeEnum.ITEM && !uom) {
				errors.push(`Row ${rowIndex}: UOM is required for items`);
				continue;
			}

			const code =
				row.Code && typeof row.Code === 'string' && row.Code.trim() !== ''
					? row.Code.trim()
					: undefined;

			const siteCodes =
				row.Sites && typeof row.Sites === 'string'
					? row.Sites.split(',')
							.map((s) => s.trim())
							.filter(Boolean)
					: undefined;

			parsed.push({
				code,
				name: name.trim(),
				categoryCode: categoryCode.trim(),
				uom: type === ItemTypeEnum.ITEM ? uom : undefined,
				hsCode:
					row['HS Code'] && typeof row['HS Code'] === 'string'
						? row['HS Code'].trim()
						: undefined,
				description:
					row.Description && typeof row.Description === 'string'
						? row.Description.trim()
						: undefined,
				isActive: !(
					row.Status &&
					typeof row.Status === 'string' &&
					row.Status.trim().toUpperCase() === 'INACTIVE'
				),
				siteCodes,
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} ${type.toLowerCase()} rows.`);
		return { items: parsed };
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
