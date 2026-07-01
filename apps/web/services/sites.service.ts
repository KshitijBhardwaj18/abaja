import type {
	CreateSiteInput,
	PaginatedResponseType,
	SitesQueryParams,
	SiteType,
	UpdateSiteInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class SitesService {
	static async getSiteById(siteId: string) {
		return ApiClient.get<SiteType>(`/api/organisations/sites/${siteId}`);
	}

	static async getSites(params?: Partial<SitesQueryParams>) {
		return ApiClient.get<PaginatedResponseType<SiteType[]>>(
			'/api/organisations/sites',
			params as Record<string, unknown>
		);
	}

	static async createSite(data: CreateSiteInput) {
		return ApiClient.post<{ message: string }>(
			'/api/organisations/sites',
			data
		);
	}

	static async updateSite(siteId: string, data: UpdateSiteInput) {
		return ApiClient.patch<{ message: string }>(
			`/api/organisations/sites/${siteId}`,
			data
		);
	}

	static async toggleActive(siteId: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/organisations/sites/${siteId}/toggle-active`,
			{}
		);
	}

	static async deleteSite(siteId: string) {
		return ApiClient.delete<{ message: string }>(
			`/api/organisations/sites/${siteId}`
		);
	}

	static async exportExcel(params?: Partial<SitesQueryParams>): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/organisations/sites/export',
			params,
			responseType: 'blob',
		});
	}
}
