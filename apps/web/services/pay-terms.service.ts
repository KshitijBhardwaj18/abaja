import type {
	CreatePayTermInput,
	PaginatedResponseType,
	PayTermStats,
	PayTermsQueryParams,
	PayTermType,
	UpdatePayTermInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class PayTermsService {
	static async getStats() {
		return ApiClient.get<PayTermStats>('/api/pay-terms/stats');
	}

	static async getPayTermById(id: string) {
		return ApiClient.get<PayTermType>(`/api/pay-terms/${id}`);
	}

	static async getAllPayTerms() {
		return ApiClient.get<PayTermType[]>('/api/pay-terms/all');
	}

	static async getPayTerms(params?: Partial<PayTermsQueryParams>) {
		return ApiClient.get<PaginatedResponseType<PayTermType[]>>(
			'/api/pay-terms',
			params as Record<string, unknown>
		);
	}

	static async createPayTerm(data: CreatePayTermInput) {
		return ApiClient.post<{ message: string }>('/api/pay-terms', data);
	}

	static async updatePayTerm(id: string, data: UpdatePayTermInput) {
		return ApiClient.patch<{ message: string }>(`/api/pay-terms/${id}`, data);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/pay-terms/${id}/toggle-active`
		);
	}

	static async deletePayTerm(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/pay-terms/${id}`);
	}

	static async uploadPayTerms(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/pay-terms/upload', formData);
	}

	static async exportExcel(
		params?: Partial<PayTermsQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/pay-terms/export',
			params,
			responseType: 'blob',
		});
	}
}
