import {
	Category,
	Organisation,
	OrganisationCategory,
	OrganisationSite,
	SiteOrganisation,
} from '@repo/db';
import {
	CreateSiteSchema,
	OrganisationSchema,
	UpdateSiteSchema,
	UploadOrganisationsSchema,
} from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type UploadOrganisationsInput = z.infer<
	typeof UploadOrganisationsSchema
>;

export interface RawOrganisationRow {
	Organisation?: string;
	Code?: string;
	'ISO Form'?: string;
	Address?: string;
	Status?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedOrganisationRow {
	code: string;
	name: string;
	isoFormNumber?: string;
	address?: string;
	isActive: boolean;
}

export interface ParsedOrganisationsOutput {
	organisations: ParsedOrganisationRow[];
}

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

export type SiteOrganisationLinkType = SiteOrganisation & {
	site: OrganisationSite;
};

export type OrganisationType = Organisation & {
	siteLinks?: SiteOrganisationLinkType[];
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

export type SiteOrganisationRefType = {
	id: string;
	organisationId: string;
	organisation: { id: string; name: string; code: string };
};

export type SiteType = OrganisationSite & {
	organisations: SiteOrganisationRefType[];
};

export type SitesQueryParams = PaginatedRequestType & {
	search?: string;
	organisationId?: string;
	ids?: string[];
};
