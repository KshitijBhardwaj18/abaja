import { z } from 'zod';
import { DateSchema, RequiredDateSchema, StringSchema } from './common.schema';

export const SupplierInvoicePaymentSchema = z.object({
	id: StringSchema.optional(),
	currency: StringSchema.min(1),
	amount: z.number().min(0),
	dueDate: RequiredDateSchema,
	paidDate: DateSchema.nullable().optional(),
	status: z.enum(['OPEN', 'PAID']),
	// Set only via the dedicated attachment upload/delete endpoints, never
	// through the invoice create/update body - present here purely so the
	// form's payment rows can round-trip existing attachment data.
	attachmentUrl: StringSchema.nullable().optional(),
	attachmentMeta: z
		.object({
			name: z.string(),
			type: z.string(),
			size: z.number(),
		})
		.nullable()
		.optional(),
});

export const CreateSupplierInvoiceSchema = z.object({
	purchaseOrderId: StringSchema.min(1, 'Purchase order is required'),
	invoiceNumber: StringSchema.min(1, 'Invoice number is required'),
	invoiceDate: DateSchema.optional(),
	dueDate: RequiredDateSchema,
	amount: z.number().min(0).optional(),
	currency: StringSchema.min(1),
	exchangeRate: z.number().min(0.0001, 'Exchange rate is required'),
	vatRate: StringSchema.min(1),
	finalPayableRo: z.number().min(0).optional(),
	remark: StringSchema.optional(),
	payments: z.array(SupplierInvoicePaymentSchema).optional(),
});
