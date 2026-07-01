import { PortAndAirportTypeEnum } from '@repo/enums';
import { z } from 'zod';

export const CreatePortAndAirportSchema = z.object({
	type: z.nativeEnum(PortAndAirportTypeEnum, 'Type is required'),
	code: z.string().trim().min(1, 'Code is required').toUpperCase(),
	name: z.string().trim().min(1, 'Name is required'),
	city: z.string().trim().optional(),
	country: z.string().trim().optional(),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadPortsAndAirportsSchema = z.object({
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
