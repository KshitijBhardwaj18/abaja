import type {
	CreateExemptionInput,
	ExemptionType,
	PaginatedResponseType,
	UpdateExemptionInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class ExemptionsService {
	static async getExemptions(params?: Record<string, unknown>) {
		return await ApiClient.get<PaginatedResponseType<ExemptionType[]>>(
			'/api/import-documents/exemptions',
			params
		);
	}

	static async getExemptionById(id: string) {
		return await ApiClient.get<ExemptionType>(
			`/api/import-documents/exemptions/${id}`
		);
	}

	static async createExemption(data: CreateExemptionInput) {
		return await ApiClient.post<{ message: string; id: string }>(
			'/api/import-documents/exemptions',
			data
		);
	}

	static async updateExemption(id: string, data: UpdateExemptionInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/import-documents/exemptions/${id}`,
			data
		);
	}

	static async deleteExemption(id: string) {
		return await ApiClient.delete<{ message: string }>(
			`/api/import-documents/exemptions/${id}`
		);
	}

	static async uploadExemptions(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/import-documents/exemptions/upload', formData);
	}

	static async exportExcel(params?: { ids?: string[] }): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/import-documents/exemptions/export',
			params,
			responseType: 'blob',
		});
	}

	static async getStats() {
		return ApiClient.get<{
			total: number;
			activeCover: number;
			expired: number;
			usedUp: number;
		}>('/api/import-documents/exemptions/stats');
	}
}
