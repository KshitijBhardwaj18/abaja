import { ItemTypeEnum } from '@repo/enums';
import { z } from 'zod';
import { RequiredDateSchema, StringSchema } from './common.schema';

export const CartonSpecSchema = z.object({
	sourceCartonId: StringSchema.optional(),
	boxType: StringSchema.optional(),
	fluteType: StringSchema.optional(),
	plyCount: z.coerce.number().optional(),
	topLiner: StringSchema.optional(),
	printFinish: StringSchema.optional(),
	gsm: z.coerce.number().optional(),
	lengthMm: z.coerce.number().optional(),
	widthMm: z.coerce.number().optional(),
	heightMm: z.coerce.number().optional(),
});

export const BoxSpecSchema = z.object({
	sourceBoxLabelId: StringSchema.optional(),
	code: StringSchema.optional(),
	refNumber: StringSchema.optional(),
	description: StringSchema.optional(),
	sizeL: z.coerce.number().optional(),
	sizeB: z.coerce.number().optional(),
	sizeH: z.coerce.number().optional(),
	colour: StringSchema.optional(),
	board: StringSchema.optional(),
});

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
	cartonSpec: CartonSpecSchema.optional(),
	boxSpec: BoxSpecSchema.optional(),
	tempId: z.string().optional(),
});

export const CreateRequisitionSchema = z.object({
	lineType: z.enum(ItemTypeEnum),
	departmentId: StringSchema.min(1, 'Organisation is required'),
	requesterId: StringSchema.min(1, 'Requester is required'),
	remarks: StringSchema.optional(),
	lines: z.array(LineItemSchema).min(1, 'At least one line item is required'),
	attachments: z.array(z.custom<File>()).optional(),
});
