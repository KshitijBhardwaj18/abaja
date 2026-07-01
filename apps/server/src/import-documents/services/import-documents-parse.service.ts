import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
	EXEMPTIONS_IMPORT_HEADERS,
	PERMITS_IMPORT_HEADERS,
} from '@repo/constants';
import type {
	ParsedExemptionRow,
	ParsedExemptionsOutput,
	ParsedPermitRow,
	ParsedPermitsOutput,
	RawExemptionRow,
	RawPermitRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class ImportDocumentsParseService {
	private readonly logger = new Logger(ImportDocumentsParseService.name);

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

	parsePermits(buffer: Buffer): ParsedPermitsOutput {
		const rows = this.readSheet<RawPermitRow>(buffer);

		this.validateHeaders(
			rows[0],
			PERMITS_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedPermitRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const org = row['Organisation Code'];
			const hsCode = row['HS Code'];
			const permitNumber = row['Permit Number'];
			const itemDescription = row['Item Description'];
			const tradeName = row['Trade Name'];
			const manufacturer = row.Manufacturer;
			const originalQty = row['Original Qty'];
			const availableQty = row['Available Qty'];

			if (!org || typeof org !== 'string' || org.trim() === '') {
				errors.push(`Row ${rowIndex}: Organisation Code is empty`);
				continue;
			}
			if (!hsCode || typeof hsCode !== 'string' || hsCode.trim() === '') {
				errors.push(`Row ${rowIndex}: HS Code is empty`);
				continue;
			}
			if (
				!permitNumber ||
				typeof permitNumber !== 'string' ||
				permitNumber.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Permit Number is empty`);
				continue;
			}
			if (
				!itemDescription ||
				typeof itemDescription !== 'string' ||
				itemDescription.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Item Description is empty`);
				continue;
			}
			if (
				!tradeName ||
				typeof tradeName !== 'string' ||
				tradeName.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Trade Name is empty`);
				continue;
			}
			if (
				!manufacturer ||
				typeof manufacturer !== 'string' ||
				manufacturer.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Manufacturer is empty`);
				continue;
			}

			const parsedOriginalQty = Number(originalQty);
			if (!originalQty || Number.isNaN(parsedOriginalQty)) {
				errors.push(`Row ${rowIndex}: Original Qty must be a valid number`);
				continue;
			}

			const parsedAvailableQty = Number(availableQty);
			if (availableQty !== null && Number.isNaN(parsedAvailableQty)) {
				errors.push(`Row ${rowIndex}: Available Qty must be a valid number`);
				continue;
			}

			const originalUom = row['Original UOM'];
			const availableUom = row['Available UOM'];

			parsed.push({
				organisationCode: org.trim(),
				hsCode: hsCode.trim(),
				permitNumber: permitNumber.trim(),
				itemDescription: itemDescription.trim(),
				tradeName: tradeName.trim(),
				manufacturer: manufacturer.trim(),
				originalQty: parsedOriginalQty,
				originalUom:
					originalUom && typeof originalUom === 'string'
						? originalUom.trim()
						: '',
				availableQty:
					availableQty !== null ? parsedAvailableQty : parsedOriginalQty,
				availableUom:
					availableUom && typeof availableUom === 'string'
						? availableUom.trim()
						: '',
				expiryDate:
					row['Expiry Date'] && typeof row['Expiry Date'] === 'string'
						? row['Expiry Date'].trim()
						: undefined,
				notes:
					row.Notes && typeof row.Notes === 'string'
						? row.Notes.trim()
						: undefined,
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} permits.`);
		return { permits: parsed };
	}

	parseExemptions(buffer: Buffer): ParsedExemptionsOutput {
		const rows = this.readSheet<RawExemptionRow>(buffer);

		this.validateHeaders(
			rows[0],
			EXEMPTIONS_IMPORT_HEADERS as unknown as string[]
		);

		const parsed: ParsedExemptionRow[] = [];
		const errors: string[] = [];
		let rowIndex = 1;

		for (const row of rows) {
			rowIndex++;

			const org = row['Organisation Code'];
			const category = row.Category;
			const hsCode = row['HS Code'];
			const itemDescription = row['Item Description'];

			if (!org || typeof org !== 'string' || org.trim() === '') {
				errors.push(`Row ${rowIndex}: Organisation Code is empty`);
				continue;
			}
			if (!category || typeof category !== 'string' || category.trim() === '') {
				errors.push(`Row ${rowIndex}: Category is empty`);
				continue;
			}
			if (!hsCode || typeof hsCode !== 'string' || hsCode.trim() === '') {
				errors.push(`Row ${rowIndex}: HS Code is empty`);
				continue;
			}
			if (
				!itemDescription ||
				typeof itemDescription !== 'string' ||
				itemDescription.trim() === ''
			) {
				errors.push(`Row ${rowIndex}: Item Description is empty`);
				continue;
			}

			const originalQtyRaw = row['Original Qty'];
			const availableQtyRaw = row['Available Qty'];

			const parsedOriginalQty =
				originalQtyRaw != null ? Number(originalQtyRaw) : undefined;
			const parsedAvailableQty =
				availableQtyRaw != null ? Number(availableQtyRaw) : undefined;

			if (parsedOriginalQty !== undefined && Number.isNaN(parsedOriginalQty)) {
				errors.push(`Row ${rowIndex}: Original Qty must be a valid number`);
				continue;
			}
			if (
				parsedAvailableQty !== undefined &&
				Number.isNaN(parsedAvailableQty)
			) {
				errors.push(`Row ${rowIndex}: Available Qty must be a valid number`);
				continue;
			}

			parsed.push({
				organisationCode: org.trim(),
				category: category.trim(),
				hsCode: hsCode.trim(),
				exemptionNumber:
					row['Exemption Number'] && typeof row['Exemption Number'] === 'string'
						? row['Exemption Number'].trim()
						: undefined,
				itemDescription: itemDescription.trim(),
				originalQty: parsedOriginalQty,
				originalUom:
					row['Original UOM'] && typeof row['Original UOM'] === 'string'
						? row['Original UOM'].trim()
						: undefined,
				availableQty: parsedAvailableQty,
				availableUom:
					row['Available UOM'] && typeof row['Available UOM'] === 'string'
						? row['Available UOM'].trim()
						: undefined,
				expiryDate:
					row['Expiry Date'] && typeof row['Expiry Date'] === 'string'
						? row['Expiry Date'].trim()
						: undefined,
				notes:
					row.Notes && typeof row.Notes === 'string'
						? row.Notes.trim()
						: undefined,
			});
		}

		this.throwIfErrors(errors);
		if (parsed.length === 0)
			throw new BadRequestException('No valid data found.');

		this.logger.log(`Parsed ${parsed.length} exemptions.`);
		return { exemptions: parsed };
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
