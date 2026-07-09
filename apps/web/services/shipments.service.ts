import type {
	CreateFreightRequestInput,
	FreightRequestType,
	PaginatedResponseType,
	ShipmentQueryParams,
	ShipmentSummary,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class ShipmentsService {
	static async getAll() {
		return await ApiClient.get<FreightRequestType[]>('/api/shipments/all');
	}

	static async getSummary(id: string) {
		return await ApiClient.get<ShipmentSummary>(`/api/shipments/${id}/summary`);
	}

	static async getById(id: string) {
		return await ApiClient.get<FreightRequestType>(`/api/shipments/${id}`);
	}

	static async getShipments(params?: Partial<ShipmentQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<FreightRequestType[]>>(
			'/api/shipments',
			params as Record<string, unknown>
		);
	}

	static async create(data: CreateFreightRequestInput) {
		return await ApiClient.post<FreightRequestType>('/api/shipments', data);
	}

	static async update(id: string, data: Partial<CreateFreightRequestInput>) {
		return await ApiClient.patch<FreightRequestType>(
			`/api/shipments/${id}`,
			data
		);
	}

	static async remove(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/shipments/${id}`);
	}

	static async exportExcel(
		params?: Partial<ShipmentQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/shipments/export',
			params,
			responseType: 'blob',
		});
	}
}
