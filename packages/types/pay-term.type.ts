import type { PayTerm } from '@repo/db';
import type { PayTermSchema, UploadPayTermsSchema } from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type PayTermType = PayTerm;

export type PayTermStats = {
	total: number;
	active: number;
	inactive: number;
};

export type CreatePayTermInput = z.infer<typeof PayTermSchema>;
export type UpdatePayTermInput = Partial<CreatePayTermInput>;
export type UploadPayTermsInput = z.infer<typeof UploadPayTermsSchema>;

export interface RawPayTermRow {
	Code?: string;
	Description?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedPayTermRow {
	code: string;
	description: string;
}

export interface ParsedPayTermsOutput {
	payTerms: ParsedPayTermRow[];
}

export type PayTermsQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};
