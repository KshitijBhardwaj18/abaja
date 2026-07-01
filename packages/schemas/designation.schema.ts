import { z } from 'zod';

export const CreateDesignationSchema = z.object({
	name: z.string().trim().min(1, 'Name is required'),
	label: z.string().trim().min(1, 'Label is required'),
	level: z.string().trim().min(1, 'Level is required'),
	description: z.string().trim().min(1, 'Description is required'),
	permissions: z.array(z.string()).optional(),
});
