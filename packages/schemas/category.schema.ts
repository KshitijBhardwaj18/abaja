import { z } from 'zod';

export const CreateCategorySchema = z.object({
	code: z.string().trim().min(1, 'Code is required').toUpperCase(),
	name: z.string().trim().min(1, 'Name is required'),
	description: z.string().trim().optional(),
	isActive: z.boolean().optional(),
});
