import { z } from 'zod';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadCartonsSchema = z.object({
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

export const CreateCartonSchema = z.object({
	code: z.string().trim().min(1, 'Code is required'),
	name: z.string().trim().min(1, 'Name is required'),
	organisationId: z.string().trim().uuid('Invalid organisation'),
	categoryId: z.string().trim().uuid('Invalid category'),
	description: z.string().trim().min(1, 'Description is required'),
	boxType: z.string().trim().min(1, 'Box type is required'),
	topLiner: z.string().trim().min(1, 'Top liner is required'),
	fluteType: z.string().trim().min(1, 'Flute type is required'),
	plyCount: z.number().int().positive('Ply count must be at least 1'),
	printFinish: z.string().trim().min(1, 'Print finish is required'),
	gsm: z.number().int().positive('GSM must be at least 1'),
	lengthMm: z.number().int().positive('Length must be at least 1'),
	widthMm: z.number().int().positive('Width must be at least 1'),
	heightMm: z.number().int().positive('Height must be at least 1'),
	uom: z.string().trim().min(1, 'Unit of measure is required'),
	isActive: z.boolean().default(true),
});

export const UpdateCartonSchema = CreateCartonSchema.partial();

export const CartonFormSchema = CreateCartonSchema;

export type CartonFormValues = z.input<typeof CartonFormSchema>;
