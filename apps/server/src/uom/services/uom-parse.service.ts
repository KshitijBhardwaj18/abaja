import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UOM_IMPORT_HEADERS } from '@repo/constants';
import type { ParsedUomRow, ParsedUomsOutput, RawUomRow } from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class UomParseService {
	private readonly logger = new Logger(UomParseService.name);

	public parseUomsFile(buffer: Buffer): ParsedUomsOutput {
		this.logger.log('Starting UOM file parsing...');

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

		const excelRows: RawUomRow[] = XLSX.utils.sheet_to_json(worksheet, {
			header: 0,
			raw: false,
			defval: null,
		});

		if (!excelRows || excelRows.length === 0) {
			throw new BadRequestException('File is empty or contains no data rows.');
		}

		this.validateHeaders(excelRows[0]);

		const parsedUoms: ParsedUomRow[] = [];
		const rowErrors: string[] = [];
		let rowIndex = 1;

		for (const row of excelRows) {
			rowIndex++;

			const uomRaw = row.UOM;
			const uomDescRaw = row['UOM Desc.'];
			const uomClassRaw = row['UOM Class'];
			const uomClassDescRaw = row['UOM Class Desc.'];

			if (!uomRaw || typeof uomRaw !== 'string' || uomRaw.trim() === '') {
				rowErrors.push(`Row ${rowIndex}: UOM is empty`);
				continue;
			}

			if (
				!uomDescRaw ||
				typeof uomDescRaw !== 'string' ||
				uomDescRaw.trim() === ''
			) {
				rowErrors.push(`Row ${rowIndex}: UOM Desc. is empty`);
				continue;
			}

			parsedUoms.push({
				uom: uomRaw.trim(),
				uomDesc: uomDescRaw.trim(),
				uomClass:
					uomClassRaw && typeof uomClassRaw === 'string'
						? uomClassRaw.trim()
						: null,
				uomClassDesc:
					uomClassDescRaw && typeof uomClassDescRaw === 'string'
						? uomClassDescRaw.trim()
						: null,
			});
		}

		if (rowErrors.length > 0) {
			this.logger.error(`Found validation errors: ${rowErrors.join('; ')}`);
			throw new BadRequestException(
				`Please fix these errors in your file:\n${rowErrors.join('\n')}`
			);
		}

		if (parsedUoms.length === 0) {
			throw new BadRequestException(
				'No valid data found. Please check that your file has the required columns and valid data.'
			);
		}

		this.logger.log(`Successfully parsed ${parsedUoms.length} UOMs.`);
		return { uoms: parsedUoms };
	}

	private validateHeaders(firstRow: RawUomRow | undefined): void {
		if (!firstRow) {
			throw new BadRequestException('File is empty or has no headers.');
		}

		const actualHeaders = Object.keys(firstRow);
		const missingHeaders = UOM_IMPORT_HEADERS.filter(
			(header) => !actualHeaders.includes(header)
		);

		if (missingHeaders.length > 0) {
			this.logger.error(
				`Missing required headers: ${missingHeaders.join(', ')}`
			);
			throw new BadRequestException(
				`Missing required columns in your file: ${missingHeaders.join(', ')}. ` +
					`Please add these columns: ${UOM_IMPORT_HEADERS.join(', ')}`
			);
		}
	}
}
