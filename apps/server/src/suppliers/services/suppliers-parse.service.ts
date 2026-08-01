import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { SUPPLIERS_IMPORT_HEADERS } from '@repo/constants';
import { SupplierType } from '@repo/db';
import type {
	ParsedSupplierRow,
	ParsedSuppliersOutput,
	RawSupplierRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class SuppliersParseService {
	private readonly logger = new Logger(SuppliersParseService.name);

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

	parseSuppliers(buffer: Buffer): ParsedSuppliersOutput {
		const rows = this.readSheet<RawSupplierRow>(buffer);
		this.validateHeaders(
			rows[0],
			SUPPLIERS_IMPORT_HEADERS as unknown as string[]
		);

		const validTypes = new Set(Object.values(SupplierType) as string[]);
		const parsed: ParsedSupplierRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const name = row.Supplier;
			const email = row.Email;
			const country = row.Country;
			const rawTypes = row.Types;

			if (!name || typeof name !== 'string' || name.trim() === '') {
				errors.push(`Row ${rowIndex}: Supplier is empty`);
				continue;
			}
			if (!email || typeof email !== 'string' || email.trim() === '') {
				errors.push(`Row ${rowIndex}: Email is empty`);
				continue;
			}
			if (!country || typeof country !== 'string' || country.trim() === '') {
				errors.push(`Row ${rowIndex}: Country is empty`);
				continue;
			}
			if (!rawTypes || typeof rawTypes !== 'string' || rawTypes.trim() === '') {
				errors.push(`Row ${rowIndex}: Types is empty`);
				continue;
			}

			const types = rawTypes
				.split(',')
				.map((t) => t.trim().toUpperCase())
				.filter(Boolean);

			const invalidTypes = types.filter((t) => !validTypes.has(t));
			if (invalidTypes.length > 0) {
				errors.push(
					`Row ${rowIndex}: Invalid supplier type(s) ${invalidTypes.join(', ')}`
				);
				continue;
			}

			const categoryCodes =
				row.Categories &&
				typeof row.Categories === 'string' &&
				row.Categories.trim() !== ''
					? row.Categories.split(',')
							.map((c) => c.trim())
							.filter(Boolean)
					: undefined;

			parsed.push({
				name: name.trim(),
				email: email.trim().toLowerCase(),
				country: country.trim(),
				types: types as SupplierType[],
				categoryCodes,
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} suppliers.`);
		return { suppliers: parsed };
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
