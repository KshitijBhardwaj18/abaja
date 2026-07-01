import { z } from 'zod';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadExemptionsSchema = z.object({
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

export const CreateExemptionSchema = z.object({
	organisationId: z.string().trim().uuid('Invalid organisation'),
	category: z.string().trim().min(1, 'Category is required'),
	hsCode: z.string().trim().min(1, 'HS code is required'),
	exemptionNumber: z.string().trim().min(1, 'Exemption number is required'),
	expiryDate: z.string().trim().min(1, 'Expiry date is required'),
	itemDescription: z.string().trim().min(1, 'Item description is required'),
	originalQty: z.number().positive('Must be greater than 0'),
	originalUom: z.string().trim().min(1, 'UOM is required'),
	availableQty: z.number().min(0, 'Cannot be negative'),
	availableUom: z.string().trim().min(1, 'UOM is required'),
	notes: z.string().trim().optional(),
	isActive: z.boolean().default(true),
});

export const UpdateExemptionSchema = CreateExemptionSchema.partial();

export const ExemptionFormSchema = CreateExemptionSchema.extend({
	attachment: z.any().optional().nullable(),
});

export type ExemptionFormValues = z.input<typeof ExemptionFormSchema>;
