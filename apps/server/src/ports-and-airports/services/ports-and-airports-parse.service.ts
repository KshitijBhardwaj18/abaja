import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
	PORT_AND_AIRPORT_TYPES,
	PORTS_AND_AIRPORTS_IMPORT_HEADERS,
} from '@repo/constants';
import { PortAndAirportTypeEnum } from '@repo/enums';
import type {
	ParsedPortAndAirportRow,
	ParsedPortsAndAirportsOutput,
	RawPortAndAirportRow,
} from '@repo/types';
import * as XLSX from 'xlsx';

@Injectable()
export class PortsAndAirportsParseService {
	private readonly logger = new Logger(PortsAndAirportsParseService.name);

	public parseFile(buffer: Buffer): ParsedPortsAndAirportsOutput {
		this.logger.log('Starting Ports & Airports file parsing...');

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

		const excelRows: RawPortAndAirportRow[] = XLSX.utils.sheet_to_json(
			worksheet,
			{
				header: 0,
				raw: false,
				defval: null,
			}
		);

		if (!excelRows || excelRows.length === 0) {
			throw new BadRequestException('File is empty or contains no data rows.');
		}

		this.validateHeaders(excelRows[0]);

		const parsed: ParsedPortAndAirportRow[] = [];
		const rowErrors: string[] = [];
		let rowIndex = 1;

		for (const row of excelRows) {
			rowIndex++;

			const codeRaw = row.Code;
			const nameRaw = row.Name;
			const typeRaw = row.Type;
			const cityRaw = row.City;
			const countryRaw = row.Country;

			if (!codeRaw || typeof codeRaw !== 'string' || codeRaw.trim() === '') {
				rowErrors.push(`Row ${rowIndex}: Code is empty`);
				continue;
			}

			if (!nameRaw || typeof nameRaw !== 'string' || nameRaw.trim() === '') {
				rowErrors.push(`Row ${rowIndex}: Name is empty`);
				continue;
			}

			if (!typeRaw || typeof typeRaw !== 'string' || typeRaw.trim() === '') {
				rowErrors.push(`Row ${rowIndex}: Type is empty`);
				continue;
			}

			const type = typeRaw.trim().toUpperCase();
			if (
				!PORT_AND_AIRPORT_TYPES.includes(
					type as (typeof PORT_AND_AIRPORT_TYPES)[number]
				)
			) {
				rowErrors.push(
					`Row ${rowIndex}: "${type}" is not a valid type. Use PORT or AIRPORT.`
				);
				continue;
			}

			parsed.push({
				type: type as PortAndAirportTypeEnum,
				code: codeRaw.trim().toUpperCase(),
				name: nameRaw.trim(),
				city: cityRaw && typeof cityRaw === 'string' ? cityRaw.trim() : null,
				country:
					countryRaw && typeof countryRaw === 'string'
						? countryRaw.trim()
						: null,
			});
		}

		if (rowErrors.length > 0) {
			this.logger.error(`Found validation errors: ${rowErrors.join('; ')}`);
			throw new BadRequestException(
				`Please fix these errors in your file:\n${rowErrors.join('\n')}`
			);
		}

		this.logger.log(`Successfully parsed ${parsed.length} ports/airports.`);
		return { items: parsed };
	}

	private validateHeaders(firstRow: RawPortAndAirportRow | undefined): void {
		if (!firstRow) {
			throw new BadRequestException('File is empty or has no headers.');
		}

		const actualHeaders = Object.keys(firstRow);
		const missingHeaders = PORTS_AND_AIRPORTS_IMPORT_HEADERS.filter(
			(header) => !actualHeaders.includes(header)
		);

		if (missingHeaders.length > 0) {
			this.logger.error(
				`Missing required headers: ${missingHeaders.join(', ')}`
			);
			throw new BadRequestException(
				`Missing required columns in your file: ${missingHeaders.join(', ')}. ` +
					`Please add these columns: ${PORTS_AND_AIRPORTS_IMPORT_HEADERS.join(', ')}`
			);
		}
	}
}
