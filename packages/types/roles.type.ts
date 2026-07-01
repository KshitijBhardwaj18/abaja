import { ROLES } from '@repo/constants';
import { Role, UserRole } from '@repo/db';

export type RoleType = (typeof ROLES)[keyof typeof ROLES];

export type UserRoleType = UserRole & {
	role: Role & {
		name: RoleType;
	};
};
