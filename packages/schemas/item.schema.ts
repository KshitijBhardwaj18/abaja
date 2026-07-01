import { z } from 'zod';
import { StringSchema } from './common.schema';

export const ItemSiteSchema = z.object({
	id: StringSchema.optional(),
	siteId: StringSchema.min(1, 'Site is required'),
});

export const ItemSchema = z.object({
	name: StringSchema.min(1, 'Name is required'),
	code: StringSchema.toUpperCase().optional(),
	description: StringSchema.optional(),
	uom: StringSchema.min(1, 'UOM is required'),
	categoryId: StringSchema.min(1, 'Category is required'),
	hsCode: StringSchema.optional(),
	isActive: z.boolean().optional(),
	sites: z.array(ItemSiteSchema).optional(),
	deletedSiteIds: z.array(StringSchema).optional(),
});
