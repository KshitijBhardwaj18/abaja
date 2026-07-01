import type { ContainerType } from '@repo/db';
import type {
	CreateContainerTypeSchema,
	UploadContainerTypesSchema,
} from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type ContainerTypeType = ContainerType;

export type CreateContainerTypeInput = z.infer<
	typeof CreateContainerTypeSchema
>;
export type UploadContainerTypesInput = z.infer<
	typeof UploadContainerTypesSchema
>;

export type ContainerTypeQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};

export type ContainerTypeStats = {
	total: number;
	active: number;
	inactive: number;
};

export interface RawContainerTypeRow {
	'Shipment Type'?: string;
	Description?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedContainerTypeRow {
	name: string;
	description: string;
}

export interface ParsedContainerTypesOutput {
	containerTypes: ParsedContainerTypeRow[];
}
