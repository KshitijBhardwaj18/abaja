import { z } from 'zod';

const CashPurchaseItemSchema = z.object({
	itemId: z.string().min(1, 'Item is required'),
	quantity: z.number().positive('Quantity must be positive'),
	uom: z.string().min(1, 'UOM is required'),
	amount: z.number().min(0, 'Amount must be non-negative'),
});

export const CashPurchaseSchema = z.object({
	requisitionId: z.string().min(1, 'Requisition is required'),
	organisationId: z.string().min(1, 'Organisation is required'),
	siteId: z.string().optional(),
	categoryId: z.string().min(1, 'Category is required'),
	supplierId: z.string().optional(),
	handlerId: z.string().optional(),
	logOnBehalfOfId: z.string().optional(),
	purchaseDate: z.string().min(1, 'Purchase date is required'),
	receiptNumber: z.string().optional(),
	notes: z.string().optional(),
	items: z
		.array(CashPurchaseItemSchema)
		.min(1, 'At least one item is required'),
});

export type CashPurchaseItemInput = z.infer<typeof CashPurchaseItemSchema>;
