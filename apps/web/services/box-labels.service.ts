import type {
	BoxLabelType,
	CreateBoxLabelInput,
	PaginatedResponseType,
	UpdateBoxLabelInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class BoxLabelsService {
	static async getBoxLabels(params?: Record<string, unknown>) {
		return await ApiClient.get<PaginatedResponseType<BoxLabelType[]>>(
			'/api/box-labels',
			params
		);
	}

	static async getAllBoxLabels() {
		return await ApiClient.get<BoxLabelType[]>('/api/box-labels/all');
	}

	static async getBoxLabelById(id: string) {
		return await ApiClient.get<BoxLabelType>(`/api/box-labels/${id}`);
	}

	static async createBoxLabel(data: CreateBoxLabelInput) {
		return await ApiClient.post<{ message: string; id: string }>(
			'/api/box-labels',
			data
		);
	}

	static async updateBoxLabel(id: string, data: UpdateBoxLabelInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/box-labels/${id}`,
			data
		);
	}

	static async deleteBoxLabel(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/box-labels/${id}`);
	}

	static async toggleActive(id: string) {
		return await ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/box-labels/${id}/toggle-active`,
			{}
		);
	}

	static async uploadBoxLabels(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/box-labels/upload', formData);
	}

	static async exportExcel(params?: { ids?: string[] }): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/box-labels/export',
			params,
			responseType: 'blob',
		});
	}

	static async getStats() {
		return ApiClient.get<{
			total: number;
			active: number;
			inactive: number;
		}>('/api/box-labels/stats');
	}
}
