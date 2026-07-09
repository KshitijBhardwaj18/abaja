import { z } from 'zod';

export const ExtractionLineSchema = z.object({
	rfqLineId: z.string(),
	unitPrice: z.number().nullable(),
	taxPct: z.number().nullable(),
	leadTimeDays: z.number().int().nullable(),
	paymentTerms: z.string().nullable(),
	confidence: z.number().min(0).max(1),
	snippet: z.string().nullable(),
});

export const QuoteExtractionSchema = z.object({
	header: z.object({
		currency: z.string().nullable(),
		quoteValidUntil: z.string().nullable(),
		discountPct: z.number().nullable(),
		paymentTerms: z.string().nullable(),
	}),
	lines: z.array(ExtractionLineSchema),
	openQuestions: z.array(z.string()),
});

export type QuoteExtraction = z.infer<typeof QuoteExtractionSchema>;

export const ReplyAnalysisSchema = z.object({
	answers: z.array(
		z.object({
			emailId: z.string(),
			answeredQuestions: z.array(z.string()),
			fullyAnswered: z.boolean(),
		})
	),
});

export type ReplyAnalysis = z.infer<typeof ReplyAnalysisSchema>;
