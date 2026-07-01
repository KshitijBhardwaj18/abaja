import { z } from 'zod';
import { RequiredDateSchema } from './common.schema';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadPermitsSchema = z.object({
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

export const CreatePermitSchema = z.object({
	organisationId: z.string().trim().uuid('Invalid organisation'),
	hsCode: z.string().trim().min(1, 'HS code is required'),
	permitNumber: z.string().trim().min(1, 'Permit number is required'),
	expiryDate: RequiredDateSchema,
	itemDescription: z.string().trim().min(1, 'Item description is required'),
	tradeName: z.string().trim().min(1, 'Trade name is required'),
	manufacturer: z.string().trim().min(1, 'Manufacturer is required'),
	originalQty: z.number().positive('Must be greater than 0'),
	originalUom: z.string().trim().min(1, 'Unit is required'),
	availableQty: z.number().min(0, 'Cannot be negative'),
	availableUom: z.string().trim().min(1, 'Unit is required'),
	notes: z.string().trim().optional(),
	isActive: z.boolean().default(true),
});

export const UpdatePermitSchema = CreatePermitSchema.partial();

export const PermitFormSchema = CreatePermitSchema.extend({
	attachment: z.any().optional().nullable(),
});

export type PermitFormValues = z.input<typeof PermitFormSchema>;
