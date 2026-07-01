import type { DocumentType } from '@repo/db';
import type {
	CreateDocumentTypeSchema,
	UploadDocumentTypesSchema,
} from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type DocumentTypeType = DocumentType;

export type CreateDocumentTypeInput = z.infer<typeof CreateDocumentTypeSchema>;
export type UploadDocumentTypesInput = z.infer<
	typeof UploadDocumentTypesSchema
>;

export type DocumentTypeQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};

export type DocumentTypeStats = {
	total: number;
	active: number;
	inactive: number;
};

export interface RawDocumentTypeRow {
	Name?: string;
	Description?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedDocumentTypeRow {
	name: string;
	description: string;
}

export interface ParsedDocumentTypesOutput {
	documentTypes: ParsedDocumentTypeRow[];
}
