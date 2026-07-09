import { z } from 'zod';
import { EmailSchema, StringSchema } from './common.schema';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadSuppliersSchema = z.object({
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

export const SupplierSchema = z.object({
	name: StringSchema.min(1, 'Supplier name is required'),
	email: EmailSchema,
	types: z.array(StringSchema).min(1, 'Select at least one supplier type'),
	country: StringSchema.min(1, 'Country is required'),
	categoryIds: z.array(StringSchema).optional(),
});
