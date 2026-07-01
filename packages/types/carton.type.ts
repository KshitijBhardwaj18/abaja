import type { Carton, CartonStatus } from '@repo/db';
import type {
	CreateCartonSchema,
	UpdateCartonSchema,
	UploadCartonsSchema,
} from '@repo/schemas';
import type { z } from 'zod';

export type { CartonStatus };

export type CartonType = Carton & {
	organisation: { id: string; name: string; code: string };
	category: { id: string; name: string; code: string } | null;
};

export type CreateCartonInput = z.infer<typeof CreateCartonSchema>;
export type UpdateCartonInput = z.infer<typeof UpdateCartonSchema>;
export type UploadCartonsInput = z.infer<typeof UploadCartonsSchema>;

export type { CartonFormValues } from '@repo/schemas';

export interface RawCartonRow {
	Code?: string;
	Name?: string;
	'Organisation Code'?: string;
	'Category Code'?: string;
	Description?: string;
	'Box Type'?: string;
	'Top Liner'?: string;
	'Flute Type'?: string;
	'Ply Count'?: string | number;
	'Print Finish'?: string;
	GSM?: string | number;
	'Length (mm)'?: string | number;
	'Width (mm)'?: string | number;
	'Height (mm)'?: string | number;
	UOM?: string;
	Status?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedCartonRow {
	code: string;
	name?: string;
	organisationCode: string;
	categoryCode?: string;
	description?: string;
	boxType?: string;
	topLiner?: string;
	fluteType?: string;
	plyCount?: number;
	printFinish?: string;
	gsm?: number;
	lengthMm?: number;
	widthMm?: number;
	heightMm?: number;
	uom?: string;
	status: 'ACTIVE' | 'INACTIVE';
}

export interface ParsedCartonsOutput {
	cartons: ParsedCartonRow[];
}
