import { z } from 'zod';

export const CreateContainerTypeSchema = z.object({
	name: z.string().trim().min(1, 'Shipment type is required'),
	description: z.string().trim().optional(),
	isActive: z.boolean().optional(),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadContainerTypesSchema = z.object({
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
