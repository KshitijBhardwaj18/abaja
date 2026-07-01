import { z } from 'zod';

export const CreateUomSchema = z.object({
	uom: z.string().trim().min(1, 'UOM code is required').toUpperCase(),
	uomDesc: z.string().trim().min(1, 'UOM description is required'),
	uomClass: z.string().trim().toUpperCase().optional(),
	uomClassDesc: z.string().trim().optional(),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadUomsSchema = z.object({
	file: z
		.any()
		.refine((file) => !!file, 'File is required.')
		.refine((file) => file?.size <= MAX_FILE_SIZE, `Max file size is 10MB.`)
		.refine(
			(file) => {
				if (!file?.name) return false;
				const fileExtension = file.name.substring(file.name.lastIndexOf('.'));
				return ACCEPTED_FILE_TYPES.includes(fileExtension.toLowerCase());
			},
			`Only ${ACCEPTED_FILE_TYPES.join(', ')} files are accepted.`
		),
});
