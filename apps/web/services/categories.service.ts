import type {
	CategoriesQueryParams,
	CategoryStats,
	CategoryType,
	CreateCategoryInput,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class CategoriesService {
	static async getStats() {
		return ApiClient.get<CategoryStats>('/api/categories/stats');
	}

	static async getAllCategories() {
		return await ApiClient.get<CategoryType[]>('/api/categories/all');
	}

	static async getCategories(params?: Partial<CategoriesQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<CategoryType[]>>(
			'/api/categories',
			params as Record<string, unknown>
		);
	}

	static async createCategory(data: CreateCategoryInput) {
		return await ApiClient.post<CategoryType>('/api/categories', data);
	}

	static async updateCategory(id: string, data: Partial<CreateCategoryInput>) {
		return await ApiClient.patch<CategoryType>(`/api/categories/${id}`, data);
	}

	static async getCategoryById(id: string) {
		return await ApiClient.get<CategoryType>(`/api/categories/${id}`);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/categories/${id}/toggle-active`
		);
	}

	static async removeCategory(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/categories/${id}`);
	}

	static async exportExcel(
		params?: Partial<CategoriesQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/categories/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadCategories(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/categories/upload', formData);
	}
}
