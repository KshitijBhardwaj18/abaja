import { Category } from '@repo/db';
import { CreateCategorySchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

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
