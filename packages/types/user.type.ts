import { Designation, User } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { CreateUserSchema } from '@repo/schemas';
import z from 'zod';
import { PaginatedRequestType, UserRoleType } from './index';

export type UserType = User & {
	designation: Designation;
	userRole: UserRoleType | null;
};

export type UserFiltersInput = PaginatedRequestType & {
	designationIds?: string[];
};

export type AllUsersQueryInput = {
	designation?: DesignationNameEnum;
};

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
