import { Category } from '@repo/db';
import { CreateCategorySchema, UploadCategoriesSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type UploadCategoriesInput = z.infer<typeof UploadCategoriesSchema>;

export interface RawCategoryRow {
	Code?: string;
	Category?: string;
	Description?: string;
	Status?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedCategoryRow {
	code: string;
	name: string;
	description?: string;
	isActive: boolean;
}

export interface ParsedCategoriesOutput {
	categories: ParsedCategoryRow[];
}

export type CategoryType = Category;

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

export type CategoriesQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};

export type CategoryStats = {
	total: number;
	active: number;
	inactive: number;
};
