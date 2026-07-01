import { z } from 'zod';
import { EmailSchema, StringSchema } from './common.schema';

export const SupplierSchema = z.object({
	name: StringSchema.min(1, 'Supplier name is required'),
	email: EmailSchema,
	types: z.array(StringSchema).min(1, 'Select at least one supplier type'),
	country: StringSchema.min(1, 'Country is required'),
	categoryIds: z.array(StringSchema).optional(),
});
