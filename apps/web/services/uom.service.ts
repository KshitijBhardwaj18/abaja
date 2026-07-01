import type {
	CreateUomInput,
	PaginatedResponseType,
	UomQueryParams,
	UomStats,
	UomType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class UomService {
	static async getStats() {
		return ApiClient.get<UomStats>('/api/uom/stats');
	}

	static async getAllUoms() {
		return await ApiClient.get<UomType[]>('/api/uom/all');
	}

	static async getUoms(params?: Partial<UomQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<UomType[]>>(
			'/api/uom',
			params as Record<string, unknown>
		);
	}

	static async getUomById(id: string) {
		return await ApiClient.get<UomType>(`/api/uom/${id}`);
	}

	static async createUom(data: CreateUomInput) {
		return await ApiClient.post<UomType>('/api/uom', data);
	}

	static async updateUom(id: string, data: Partial<CreateUomInput>) {
		return await ApiClient.patch<UomType>(`/api/uom/${id}`, data);
	}

	static async deleteUom(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/uom/${id}`);
	}

	static async exportExcel(params?: Partial<UomQueryParams>): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/uom/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadUoms(formData: FormData) {
		return await ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/uom/upload', formData);
	}
}
