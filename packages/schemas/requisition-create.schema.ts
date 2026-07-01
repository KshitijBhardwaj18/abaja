import { ItemTypeEnum } from '@repo/enums';
import { z } from 'zod';
import { RequiredDateSchema, StringSchema } from './common.schema';

export const LineItemSchema = z.object({
	siteProductFor: StringSchema.min(1, 'Site is required'),
	category: StringSchema.min(1, 'Category is required'),
	subcategory: StringSchema,
	itemId: StringSchema.min(1, 'Item is required'),
	itemDescription: StringSchema,
	itemCodeReference: StringSchema,
	hsCode: StringSchema,
	referenceNumber: StringSchema,
	needByDate: RequiredDateSchema,
	quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
	uom: StringSchema.min(1, 'UOM is required'),
	availableStock: z.coerce.number().optional(),
	productUsedFor: StringSchema,
	remarks: StringSchema,
	contractDuration: StringSchema,
	contractRenewalDate: z.string().optional(),
	supportingFiles: z.array(z.custom<File>()).optional(),
	tempId: z.string().optional(),
});

export const CreateRequisitionSchema = z.object({
	lineType: z.enum(ItemTypeEnum),
	departmentId: StringSchema,
	requesterId: StringSchema.optional(),
	remarks: StringSchema.optional(),
	lines: z.array(LineItemSchema).min(1, 'At least one line item is required'),
	attachments: z.array(z.custom<File>()).optional(),
});
