import {
	Category,
	Organisation,
	OrganisationCategory,
	OrganisationSite,
} from '@repo/db';
import {
	CreateSiteSchema,
	OrganisationSchema,
	UpdateSiteSchema,
} from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type OrganisationStats = {
	totalOrganisations: number;
	totalSites: number;
	activeOrganisations: number;
	activeSites: number;
};

export type OrganisationCategoryType = Omit<
	OrganisationCategory,
	'category'
> & {
	category: Omit<Category, 'createdAt' | 'updatedAt'>;
};

export type OrganisationType = Organisation & {
	organisationSites?: OrganisationSite[];
	categories: OrganisationCategoryType[];
	factoryManager?: { id: string; name: string } | null;
};

export type OrganisationInput = z.infer<typeof OrganisationSchema>;
export type UpdateOrganisationInput = Partial<OrganisationInput>;

export type OrganisationsQueryParams = PaginatedRequestType & {
	search?: string;
	categoryId?: string;
	isFMApprovalRequired?: boolean;
	ids?: string[];
};

export type CreateSiteInput = z.infer<typeof CreateSiteSchema>;
export type UpdateSiteInput = z.infer<typeof UpdateSiteSchema>;

export type SiteType = OrganisationSite & {
	organisation: { id: string; name: string; code: string };
};

export type SitesQueryParams = PaginatedRequestType & {
	search?: string;
	organisationId?: string;
	ids?: string[];
};
