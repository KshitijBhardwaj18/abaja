import { PortAndAirportTypeEnum } from '@repo/enums';

export const PORTS_AND_AIRPORTS_IMPORT_HEADERS = [
	'Code',
	'Name',
	'Type',
	'City',
	'Country',
] as const;

export const PORTS_AND_AIRPORTS_EXPORT_HEADERS = [
	'Code',
	'Type',
	'Name (POL / POD)',
	'City',
	'Country',
] as const;

export const PORT_AND_AIRPORT_TYPES = [
	PortAndAirportTypeEnum.PORT,
	PortAndAirportTypeEnum.AIRPORT,
] as const;
