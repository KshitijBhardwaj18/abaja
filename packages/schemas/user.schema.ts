import { z } from 'zod';

export const CreateUserSchema = z.object({
	name: z.string().trim().min(1, 'Name is required'),
	email: z.email('Invalid email address').trim().toLowerCase(),
	designationId: z.string().trim().min(1, 'Designation is required'),
	permissions: z.array(z.string()).optional(),
	isSystemAdmin: z.boolean().optional(),
	organisationIds: z.array(z.string()).optional(),
});
