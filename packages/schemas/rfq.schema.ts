import { z } from 'zod';

export const QuoteLineSchema = z.object({
	rfqLineId: z.string().uuid(),
	unitPrice: z.number().min(0),
	taxPct: z.number().min(0).max(100).optional(),
	leadTimeDays: z.number().min(0).optional(),
	paymentTerms: z.string().optional(),
});

export const LogQuoteSchema = z.object({
	currency: z.string().min(1, 'Currency is required'),
	quoteValidUntil: z.string().min(1, 'Valid until date is required'),
	discountPct: z.number().min(0).max(100).optional(),
	remarks: z.string().optional(),
	qualifications: z.array(z.string()).optional(),
	lines: z.array(QuoteLineSchema).min(1, 'At least one line is required'),
});

export type LogQuoteFormValues = z.infer<typeof LogQuoteSchema>;
export type LogQuotePayload = LogQuoteFormValues;
