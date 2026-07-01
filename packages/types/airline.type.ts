import type { Airline } from '@repo/db';
import type { CreateAirlineSchema, UploadAirlinesSchema } from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type AirlineType = Airline;

export type CreateAirlineInput = z.infer<typeof CreateAirlineSchema>;
export type UploadAirlinesInput = z.infer<typeof UploadAirlinesSchema>;

export type AirlineQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};

export type AirlineStats = {
	total: number;
	active: number;
	inactive: number;
};

export interface RawAirlineRow {
	Code?: string;
	Airline?: string;
	Country?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedAirlineRow {
	code: string;
	name: string;
	country: string;
}

export interface ParsedAirlinesOutput {
	airlines: ParsedAirlineRow[];
}
