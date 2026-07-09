import type {
	CartonType,
	CreateCartonInput,
	PaginatedResponseType,
	UpdateCartonInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class CartonsService {
	static async getCartons(params?: Record<string, unknown>) {
		return await ApiClient.get<PaginatedResponseType<CartonType[]>>(
			'/api/cartons',
			params
		);
	}

	static async getAllCartons() {
		return await ApiClient.get<CartonType[]>('/api/cartons/all');
	}

	static async getCartonById(id: string) {
		return await ApiClient.get<CartonType>(`/api/cartons/${id}`);
	}

	static async createCarton(data: CreateCartonInput) {
		return await ApiClient.post<{ message: string; id: string }>(
			'/api/cartons',
			data
		);
	}

	static async updateCarton(id: string, data: UpdateCartonInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/cartons/${id}`,
			data
		);
	}

	static async deleteCarton(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/cartons/${id}`);
	}

	static async toggleActive(id: string) {
		return await ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/cartons/${id}/toggle-active`,
			{}
		);
	}

	static async uploadCartons(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/cartons/upload', formData);
	}

	static async exportExcel(params?: { ids?: string[] }): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/cartons/export',
			params,
			responseType: 'blob',
		});
	}

	static async getStats() {
		return ApiClient.get<{
			total: number;
			active: number;
			inactive: number;
		}>('/api/cartons/stats');
	}
}
