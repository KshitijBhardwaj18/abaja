import { z } from 'zod';

const nullableNumber = z.number().nullable().optional();
const nullableInt = z.number().int().nullable().optional();
const nullableString = z.string().nullable().optional();

export const FreightQuoteSchema = z.object({
	incoterm: nullableString,
	transitDays: nullableInt,
	rateValidUntil: nullableString,
	paymentTerms: nullableString,
	certifications: z.array(z.string()).optional(),
	currency: nullableString,
	landedCost: nullableNumber,
});
