import type {
	CreatePortAndAirportInput,
	PaginatedResponseType,
	PortAndAirportType,
	PortsAndAirportsQueryParams,
	PortsAndAirportsStats,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class PortsAndAirportsService {
	static async getStats() {
		return ApiClient.get<PortsAndAirportsStats>(
			'/api/ports-and-airports/stats'
		);
	}

	static async getById(id: string) {
		return ApiClient.get<PortAndAirportType>(`/api/ports-and-airports/${id}`);
	}

	static async getAll() {
		return await ApiClient.get<PortAndAirportType[]>(
			'/api/ports-and-airports/all'
		);
	}

	static async getPaginated(params?: Partial<PortsAndAirportsQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<PortAndAirportType[]>>(
			'/api/ports-and-airports',
			params as Record<string, unknown>
		);
	}

	static async create(data: CreatePortAndAirportInput) {
		return await ApiClient.post<PortAndAirportType>(
			'/api/ports-and-airports',
			data
		);
	}

	static async update(id: string, data: Partial<CreatePortAndAirportInput>) {
		return await ApiClient.patch<PortAndAirportType>(
			`/api/ports-and-airports/${id}`,
			data
		);
	}

	static async remove(id: string) {
		return await ApiClient.delete<{ message: string }>(
			`/api/ports-and-airports/${id}`
		);
	}

	static async upload(formData: FormData) {
		return await ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/ports-and-airports/upload', formData);
	}

	static async exportExcel(
		params?: Partial<PortsAndAirportsQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/ports-and-airports/export',
			params,
			responseType: 'blob',
		});
	}
}
