import { z } from 'zod';

export const DocumentFormSchema = z.object({
	category: z.string().min(1).optional(),
	referenceId: z.string().optional(),
	documentTypeId: z.string().min(1, 'Document type is required'),
	documentNumber: z.string().nullable().optional(),
	supplierId: z.string().nullable().optional(),
	issuedAt: z.string().nullable().optional(),
	notes: z.string().nullable().optional(),
});
