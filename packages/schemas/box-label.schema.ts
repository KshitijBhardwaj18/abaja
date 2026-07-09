import { z } from 'zod';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadBoxLabelsSchema = z.object({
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

export const CreateBoxLabelSchema = z.object({
	code: z.string().trim().min(1, 'Code is required'),
	refNumber: z.string().trim().min(1, 'Ref number is required'),
	description: z.string().trim().min(1, 'Description is required'),
	sizeL: z.number().int().positive('Size L must be at least 1').optional(),
	sizeB: z.number().int().positive('Size B must be at least 1').optional(),
	sizeH: z.number().int().positive('Size H must be at least 1').optional(),
	colour: z.string().trim().optional(),
	board: z.string().trim().optional(),
	isActive: z.boolean().default(true),
});

export const UpdateBoxLabelSchema = CreateBoxLabelSchema.partial();

export const BoxLabelFormSchema = CreateBoxLabelSchema;

export type BoxLabelFormValues = z.input<typeof BoxLabelFormSchema>;
