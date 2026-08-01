import { z } from 'zod';

export const FreightPoFormSchema = z.object({
	etdDate: z.string().nullable().optional(),
	etaDate: z.string().nullable().optional(),
	subject: z.string().nullable().optional(),
	documentRef: z.string().nullable().optional(),
	paymentTerms: z.string().nullable().optional(),
	termsAndConditions: z.array(z.string()).optional(),
	documentTypeIds: z.array(z.string()).optional(),
});
