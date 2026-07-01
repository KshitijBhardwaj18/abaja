import { PortAndAirport } from '@repo/db';
import { PortAndAirportTypeEnum } from '@repo/enums';
import {
	CreatePortAndAirportSchema,
	UploadPortsAndAirportsSchema,
} from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export interface RawPortAndAirportRow {
	Code?: string;
	Name?: string;
	Type?: string;
	City?: string;
	Country?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedPortAndAirportRow {
	type: PortAndAirportTypeEnum;
	code: string;
	name: string;
	city: string | null;
	country: string | null;
}

export interface ParsedPortsAndAirportsOutput {
	items: ParsedPortAndAirportRow[];
}

export type PortAndAirportType = PortAndAirport;

export type CreatePortAndAirportInput = z.infer<
	typeof CreatePortAndAirportSchema
>;

export type UploadPortsAndAirportsInput = z.infer<
	typeof UploadPortsAndAirportsSchema
>;

export type PortsAndAirportsQueryParams = PaginatedRequestType & {
	type?: PortAndAirportTypeEnum;
	search?: string;
	country?: string;
	ids?: string[];
};

export type PortsAndAirportsStats = {
	total: number;
	airports: number;
	seaports: number;
};
