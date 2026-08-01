import type {
	OrganisationInput,
	OrganisationStats,
	OrganisationsQueryParams,
	OrganisationType,
	PaginatedResponseType,
	UpdateOrganisationInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class OrganisationsService {
	static async getStats() {
		return await ApiClient.get<OrganisationStats>('/api/organisations/stats');
	}

	static async getOrganisationById(id: string) {
		return ApiClient.get<OrganisationType>(`/api/organisations/${id}`);
	}

	static async getAllOrganisations() {
		return await ApiClient.get<OrganisationType[]>('/api/organisations/all');
	}

	static async getOrganisations(params?: Partial<OrganisationsQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<OrganisationType[]>>(
			'/api/organisations',
			params as Record<string, unknown>
		);
	}

	static async createOrganisation(data: OrganisationInput) {
		return await ApiClient.post<OrganisationType>('/api/organisations', data);
	}

	static async updateOrganisation(id: string, data: UpdateOrganisationInput) {
		return await ApiClient.patch<OrganisationType>(
			`/api/organisations/${id}`,
			data
		);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/organisations/${id}/toggle-active`,
			{}
		);
	}

	static async removeOrganisation(id: string) {
		return await ApiClient.delete<{ message: string }>(
			`/api/organisations/${id}`
		);
	}

	static async exportExcel(
		params?: Partial<OrganisationsQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/organisations/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadOrganisations(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/organisations/upload', formData);
	}

	static async uploadSites(formData: FormData) {
		return ApiClient.post<{
			created: number;
			skipped: number;
			message: string;
		}>('/api/organisations/sites/upload', formData);
	}
}
