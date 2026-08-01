import { z } from 'zod';

// The cost's name is created once at the line-item level (shared across
// suppliers) - a supplier's quote only ever supplies an amount against an
// already-existing added cost id.
export const AddedCostAmountSchema = z.object({
	addedCostId: z.string().uuid(),
	amount: z.number().min(0),
});

export const QuoteLineSchema = z.object({
	rfqLineId: z.string().uuid(),
	unitPrice: z.number().min(0),
	taxPct: z.number().min(0).max(100).optional(),
	leadTimeDays: z.number().min(0).optional(),
	paymentTerms: z.string().optional(),
	addedCostAmounts: z.array(AddedCostAmountSchema).optional(),
});

export const LogQuoteSchema = z.object({
	currency: z.string().min(1, 'Currency is required'),
	quoteValidUntil: z.string().min(1, 'Valid until date is required'),
	discountPct: z.number().min(0).max(100).optional(),
	// 1 unit of `currency` = this many Oman Rial - one rate per supplier, not
	// per line item.
	rateToOmanRial: z.number().min(0).optional(),
	remarks: z.string().optional(),
	qualifications: z.array(z.string()).optional(),
	lines: z.array(QuoteLineSchema).min(1, 'At least one line is required'),
});

export type LogQuoteFormValues = z.infer<typeof LogQuoteSchema>;
export type LogQuotePayload = LogQuoteFormValues;
