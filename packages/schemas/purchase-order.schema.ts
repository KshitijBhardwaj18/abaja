import { z } from 'zod';
import { DateSchema, RequiredDateSchema, StringSchema } from './common.schema';

export const POLineItemSchema = z.object({
	id: StringSchema.optional(),
	rfqLineId: StringSchema.nullable().optional(),
	requisitionLineId: StringSchema,
	srNo: z.number().int().positive(),
	productName: StringSchema.min(1, 'Product name is required'),
	hsCode: StringSchema.optional(),
	needByDate: DateSchema.optional(),
	quantity: z.number().positive('Quantity must be greater than 0'),
	unitRate: z.number().min(0, 'Unit rate is required'),
	vatPct: z.number().min(0).max(100).optional(),
	lineTotal: z.number().min(0),
	itemId: StringSchema.optional(),
	finishedProductNotes: StringSchema.optional(),
	importDocumentId: z.string().uuid().nullable().optional(),
});

export const POAdditionalChargeSchema = z.object({
	id: StringSchema.optional(),
	srNo: z.number().int().positive(),
	label: StringSchema.min(1, 'Charge name is required'),
	amount: z.number().min(0),
});

export const PurchaseOrderSchema = z.object({
	// Header
	poDate: RequiredDateSchema,
	requisitionNumber: StringSchema,
	isoDocumentRef: StringSchema.optional(),
	// Footer and stamp always mirror this same organisation — no separate
	// field, the backend derives both from letterheadOrganisationId.
	letterheadOrganisationId: z.string().uuid().nullable().optional(),
	deliveryRequiredBy: RequiredDateSchema,
	currency: StringSchema.min(1, 'Currency is required'),
	rateToOmanRial: z.number().min(0).optional(),

	// Parties & Addresses
	toSupplier: StringSchema.optional(),
	toSupplierAddress: StringSchema.optional(),
	masterSupplierId: z.string().uuid().nullable().optional(),
	correspondenceOrgName: StringSchema.optional(),
	correspondenceAddress: StringSchema.optional(),
	deliveryTo: StringSchema.optional(),
	subject: StringSchema.optional(),

	// Line items
	lineItems: z
		.array(POLineItemSchema)
		.min(1, 'At least one line item is required'),

	// Financials
	supplierDiscountPercentage: z.number().min(0).max(100).optional(),
	additionalCharges: z.array(POAdditionalChargeSchema).optional(),
	subtotal: z.number().min(0),
	vatAmount: z.number().min(0),
	totalAmount: z.number().min(0),

	// Shipping & Inspection
	modeOfTransport: StringSchema.optional(),
	deliveryTerms: StringSchema.optional(),
	inspectionTerms: StringSchema.optional(),

	// Terms & Conditions
	paymentTerms: StringSchema.optional(),
	confirmationWriteup: StringSchema.optional(),
	termsAndConditions: z.array(StringSchema).optional(),
	documentsRequired: z.array(StringSchema).optional(),
});
