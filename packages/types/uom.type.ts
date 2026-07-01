import { Uom } from '@repo/db';
import { CreateUomSchema, UploadUomsSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export interface RawUomRow {
	UOM?: string;
	'UOM Desc.'?: string;
	'UOM Class'?: string;
	'UOM Class Desc.'?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedUomRow {
	uom: string;
	uomDesc: string;
	uomClass: string | null;
	uomClassDesc: string | null;
}

export interface ParsedUomsOutput {
	uoms: ParsedUomRow[];
}

export type UomType = Uom;

export type CreateUomInput = z.infer<typeof CreateUomSchema>;

export type UploadUomsInput = z.infer<typeof UploadUomsSchema>;

export type UomQueryParams = PaginatedRequestType & {
	search?: string;
	uomClass?: string;
	ids?: string[];
};

export type UomStats = {
	total: number;
	quantityUnits: number;
	packagingUnits: number;
	weightMeasurements: number;
};
