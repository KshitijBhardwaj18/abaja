import type {
	AirlineQueryParams,
	AirlineStats,
	AirlineType,
	CreateAirlineInput,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class AirlinesService {
	static async getStats() {
		return ApiClient.get<AirlineStats>('/api/airlines/stats');
	}

	static async getAll() {
		return ApiClient.get<AirlineType[]>('/api/airlines/all');
	}

	static async getById(id: string) {
		return ApiClient.get<AirlineType>(`/api/airlines/${id}`);
	}

	static async getAirlines(params?: Partial<AirlineQueryParams>) {
		return ApiClient.get<PaginatedResponseType<AirlineType[]>>(
			'/api/airlines',
			params as Record<string, unknown>
		);
	}

	static async create(data: CreateAirlineInput) {
		return ApiClient.post<AirlineType>('/api/airlines', data);
	}

	static async update(id: string, data: Partial<CreateAirlineInput>) {
		return ApiClient.patch<AirlineType>(`/api/airlines/${id}`, data);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/airlines/${id}/toggle-active`
		);
	}

	static async remove(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/airlines/${id}`);
	}

	static async exportExcel(
		params?: Partial<AirlineQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/airlines/export',
			params,
			responseType: 'blob',
		});
	}

	static async upload(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/airlines/upload', formData);
	}
}
