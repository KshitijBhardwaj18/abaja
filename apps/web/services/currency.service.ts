import type {
	CreateCurrencyInput,
	CurrencyQueryParams,
	CurrencyStats,
	CurrencyType,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class CurrencyService {
	static async getStats() {
		return ApiClient.get<CurrencyStats>('/api/currency/stats');
	}

	static async getAllCurrencies() {
		return await ApiClient.get<CurrencyType[]>('/api/currency/all');
	}

	static async getCurrencies(params?: Partial<CurrencyQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<CurrencyType[]>>(
			'/api/currency',
			params as Record<string, unknown>
		);
	}

	static async getCurrencyById(id: string) {
		return await ApiClient.get<CurrencyType>(`/api/currency/${id}`);
	}

	static async createCurrency(data: CreateCurrencyInput) {
		return await ApiClient.post<CurrencyType>('/api/currency', data);
	}

	static async updateCurrency(id: string, data: Partial<CreateCurrencyInput>) {
		return await ApiClient.patch<CurrencyType>(`/api/currency/${id}`, data);
	}

	static async deleteCurrency(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/currency/${id}`);
	}

	static async exportExcel(
		params?: Partial<CurrencyQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/currency/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadCurrencies(formData: FormData) {
		return await ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/currency/upload', formData);
	}
}
