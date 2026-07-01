import { z } from 'zod';
import { StringSchema } from './common.schema';

export const CreateSiteSchema = z.object({
	organisationId: StringSchema.min(1, 'Organisation is required'),
	name: StringSchema.min(1, 'Site name is required'),
	isActive: z.boolean(),
});

export const UpdateSiteSchema = z.object({
	name: StringSchema.min(1, 'Site name is required'),
	isActive: z.boolean(),
});

export const OrganisationSchema = z
	.object({
		name: StringSchema.min(1, 'Organisation name is required'),
		code: StringSchema.min(1, 'Code is required').toUpperCase(),
		isoFormNumber: StringSchema.optional(),
		address: StringSchema.optional(),
		isFMApprovalRequired: z.boolean(),
		factoryManagerId: StringSchema.optional(),

		categoryIds: z.array(StringSchema).optional(),
		deletedCategoryIds: z.array(StringSchema).optional(),
	})
	.refine((data) => !data.isFMApprovalRequired || !!data.factoryManagerId, {
		message: 'Factory Manager is required when FM approval is enabled',
		path: ['factoryManagerId'],
	});
