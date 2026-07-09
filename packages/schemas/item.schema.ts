import { z } from 'zod';
import { StringSchema } from './common.schema';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadItemsSchema = z.object({
	file: z
		.any()
		.refine((file) => !!file, 'File is required.')
		.refine((file) => file?.size <= MAX_FILE_SIZE, 'Max file size is 10MB.')
		.refine(
			(file) => {
				if (!file?.name) return false;
				const ext = file.name.substring(file.name.lastIndexOf('.'));
				return ACCEPTED_FILE_TYPES.includes(ext.toLowerCase());
			},
			`Only ${ACCEPTED_FILE_TYPES.join(', ')} files are accepted.`
		),
});

export const ItemSiteSchema = z.object({
	id: StringSchema.optional(),
	siteId: StringSchema.min(1, 'Site is required'),
});

export const ItemSchema = z.object({
	name: StringSchema.min(1, 'Name is required'),
	code: StringSchema.toUpperCase().optional(),
	description: StringSchema.optional(),
	uom: StringSchema.optional(),
	categoryId: StringSchema.min(1, 'Category is required'),
	hsCode: StringSchema.optional(),
	isActive: z.boolean().optional(),
	sites: z.array(ItemSiteSchema).optional(),
	deletedSiteIds: z.array(StringSchema).optional(),
});
