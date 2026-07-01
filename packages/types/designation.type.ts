import { Designation } from '@repo/db';
import { CreateDesignationSchema } from '@repo/schemas';
import { z } from 'zod';

export type DesignationType = Designation & {
	_count?: {
		users: number;
	} | null;
};

export type CreateDesignationInput = z.infer<typeof CreateDesignationSchema>;
