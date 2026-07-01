import type {
	CreatePermitInput,
	PaginatedResponseType,
	PermitType,
	UpdatePermitInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class PermitsService {
	static async getPermits(params?: Record<string, unknown>) {
		return await ApiClient.get<PaginatedResponseType<PermitType[]>>(
			'/api/import-documents/permits',
			params
		);
	}

	static async getPermitById(id: string) {
		return await ApiClient.get<PermitType>(
			`/api/import-documents/permits/${id}`
		);
	}

	static async createPermit(data: CreatePermitInput) {
		return await ApiClient.post<{ message: string; id: string }>(
			'/api/import-documents/permits',
			data
		);
	}

	static async updatePermit(id: string, data: UpdatePermitInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/import-documents/permits/${id}`,
			data
		);
	}

	static async deletePermit(id: string) {
		return await ApiClient.delete<{ message: string }>(
			`/api/import-documents/permits/${id}`
		);
	}

	static async uploadPermits(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/import-documents/permits/upload', formData);
	}

	static async exportExcel(params?: { ids?: string[] }): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/import-documents/permits/export',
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
		}>('/api/import-documents/permits/stats');
	}
}
