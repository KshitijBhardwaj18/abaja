import { z } from 'zod';

export const GrnLineSchema = z.object({
	poLineItemId: z.string().uuid(),
	receivedQty: z.number().min(0),
});

export const CreateGrnSchema = z.object({
	reason: z
		.enum(['QUANTITY_VARIANCE', 'DAMAGED_GOODS', 'OTHER'])
		.optional()
		.refine((v) => v !== undefined, { message: 'Please select a reason' }),
	otherReason: z.string().optional(),
	note: z.string().optional(),
	lines: z.array(GrnLineSchema).min(1),
});

export type CreateGrnInput = z.infer<typeof CreateGrnSchema>;
