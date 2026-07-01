import { z } from 'zod';

export const CurrencySchema = z.object({
	isoCode: z
		.string()
		.trim()
		.min(1, 'ISO code is required')
		.max(3, 'ISO code must be at most 3 characters')
		.toUpperCase(),
	numericIsoCode: z.string().trim().optional(),
	currencyName: z.string().trim().min(1, 'Currency name is required'),
	countryOrRegion: z.string().trim().optional(),
	symbol: z.string().trim().optional(),
	rateToOmanRial: z.number().positive().optional(),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadCurrenciesSchema = z.object({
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
