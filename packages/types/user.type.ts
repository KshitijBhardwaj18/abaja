import { Designation, Organisation, User, UserOrganisation } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { CreateUserSchema } from '@repo/schemas';
import z from 'zod';
import { PaginatedRequestType, UserRoleType } from './index';

export type UserOrganisationType = UserOrganisation & {
	organisation: Organisation;
};

export type UserType = User & {
	designation: Designation;
	userRole: UserRoleType | null;
	userOrganisations?: UserOrganisationType[];
};

export type UserFiltersInput = PaginatedRequestType & {
	designationIds?: string[];
};

export type AllUsersQueryInput = {
	designation?: DesignationNameEnum;
	organisationId?: string;
};

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
