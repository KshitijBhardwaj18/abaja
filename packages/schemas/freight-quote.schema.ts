import { z } from 'zod';

const nullableNumber = z.number().nullable().optional();
const nullableInt = z.number().int().nullable().optional();
const nullableString = z.string().nullable().optional();

export const FreightQuoteSchema = z.object({
	transitDays: nullableInt,
	rateValidUntil: nullableString,
	paymentTerms: nullableString,
	certifications: z.array(z.string()).optional(),
	currency: nullableString,

	originSubtotal: nullableNumber,
	freightSubtotal: nullableNumber,
	destinationSubtotal: nullableNumber,
	destCustomsDuties: nullableNumber,
	quotedTotal: nullableNumber,
});
