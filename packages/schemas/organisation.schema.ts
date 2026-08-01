import { z } from 'zod';
import { StringSchema } from './common.schema';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = ['.xlsx', '.xls', '.csv'];

export const UploadOrganisationsSchema = z.object({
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

export const CreateSiteSchema = z.object({
	organisationIds: z
		.array(StringSchema)
		.min(1, 'At least one organisation is required'),
	name: StringSchema.min(1, 'Site name is required'),
	code: StringSchema.optional(),
	isActive: z.boolean(),
});

export const UpdateSiteSchema = z.object({
	name: StringSchema.min(1, 'Site name is required'),
	code: StringSchema.optional(),
	isActive: z.boolean(),
	organisationIds: z
		.array(StringSchema)
		.min(1, 'At least one organisation is required')
		.optional(),
});

export const OrganisationSchema = z
	.object({
		name: StringSchema.min(1, 'Organisation name is required'),
		code: StringSchema.min(1, 'Code is required').toUpperCase(),
		isoFormNumber: StringSchema.optional(),
		address: StringSchema.optional(),
		isFMApprovalRequired: z.boolean(),
		factoryManagerId: StringSchema.optional(),

		vatNumber: StringSchema.optional(),
		taxNumber: StringSchema.optional(),
		phone: StringSchema.optional(),
		email: StringSchema.optional().refine(
			(val) => !val || z.email().safeParse(val).success,
			'Invalid email address'
		),
		website: StringSchema.optional(),
		vatSuspensionNo: StringSchema.optional(),
		customsCode: StringSchema.optional(),

		categoryIds: z.array(StringSchema).optional(),
		deletedCategoryIds: z.array(StringSchema).optional(),
	})
	.refine((data) => !data.isFMApprovalRequired || !!data.factoryManagerId, {
		message: 'Factory Manager is required when FM approval is enabled',
		path: ['factoryManagerId'],
	});
