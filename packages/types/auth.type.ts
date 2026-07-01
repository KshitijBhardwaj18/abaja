import {
	LoginEmailSchema,
	OtpSchema,
	SetPasswordSchema,
	SupplierLoginSchema,
} from '@repo/schemas';
import { z } from 'zod';
import { DesignationType } from './designation.type';
import { PermissionValueType } from './permissions.type';
import { RoleType } from './roles.type';

export interface AuthContextType {
	id: string;
	email: string;
	name: string;
	image?: string | null;
	designation: DesignationType | null;
	role: RoleType;
	permissions: PermissionValueType[];
}

export type LoginEmailInput = z.infer<typeof LoginEmailSchema>;
export type OtpInput = z.infer<typeof OtpSchema>;
export type SupplierLoginInput = z.infer<typeof SupplierLoginSchema>;
export type SetPasswordInput = z.infer<typeof SetPasswordSchema>;
