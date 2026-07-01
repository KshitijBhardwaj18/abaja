import type {
	ContainerTypeQueryParams,
	ContainerTypeStats,
	ContainerTypeType,
	CreateContainerTypeInput,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class ContainerTypesService {
	static async getStats() {
		return ApiClient.get<ContainerTypeStats>('/api/container-types/stats');
	}

	static async getAll() {
		return await ApiClient.get<ContainerTypeType[]>('/api/container-types/all');
	}

	static async getById(id: string) {
		return await ApiClient.get<ContainerTypeType>(`/api/container-types/${id}`);
	}

	static async getContainerTypes(params?: Partial<ContainerTypeQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<ContainerTypeType[]>>(
			'/api/container-types',
			params as Record<string, unknown>
		);
	}

	static async create(data: CreateContainerTypeInput) {
		return await ApiClient.post<ContainerTypeType>(
			'/api/container-types',
			data
		);
	}

	static async update(id: string, data: Partial<CreateContainerTypeInput>) {
		return await ApiClient.patch<ContainerTypeType>(
			`/api/container-types/${id}`,
			data
		);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/container-types/${id}/toggle-active`
		);
	}

	static async delete(id: string) {
		return await ApiClient.delete<{ message: string }>(
			`/api/container-types/${id}`
		);
	}

	static async exportExcel(
		params?: Partial<ContainerTypeQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/container-types/export',
			params,
			responseType: 'blob',
		});
	}

	static async upload(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/container-types/upload', formData);
	}
}
