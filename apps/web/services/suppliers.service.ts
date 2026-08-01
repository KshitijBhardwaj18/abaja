import type {
	PaginatedResponseType,
	SupplierInput,
	SupplierStats,
	SuppliersQueryParams,
	SupplierType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class SuppliersService {
	static async getStats() {
		return ApiClient.get<SupplierStats>('/api/suppliers/stats');
	}

	static async getAllSuppliers() {
		return ApiClient.get<Pick<SupplierType, 'id' | 'name' | 'code'>[]>(
			'/api/suppliers/all'
		);
	}

	static async getSuppliers(params?: Partial<SuppliersQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<SupplierType[]>>(
			'/api/suppliers',
			params as Record<string, unknown>
		);
	}

	static async createSupplier(data: SupplierInput) {
		return await ApiClient.post<SupplierType>('/api/suppliers', data);
	}

	static async toggleStatus(id: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/suppliers/${id}/toggle-status`
		);
	}

	static async inviteSupplier(id: string) {
		return await ApiClient.post<{ message: string }>(
			`/api/suppliers/${id}/invite`
		);
	}

	static async exportExcel(
		params?: Partial<SuppliersQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/suppliers/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadSuppliers(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/suppliers/upload', formData);
	}
}
