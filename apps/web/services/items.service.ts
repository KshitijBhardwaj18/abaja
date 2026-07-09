import type { ItemTypeEnum } from '@repo/enums';
import type {
	CreateItemInput,
	ItemStats,
	ItemsQueryParams,
	ItemType,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class ItemsService {
	static async getStats(type?: ItemTypeEnum) {
		return ApiClient.get<ItemStats>('/api/items/stats', {
			type,
		} as Record<string, unknown>);
	}

	static async getAllItems({
		type,
		unapproved,
	}: {
		type?: ItemTypeEnum;
		unapproved?: boolean;
	}) {
		return await ApiClient.get<ItemType[]>('/api/items/all', {
			type,
			unapproved: unapproved ? 'true' : 'false',
		} as Record<string, unknown>);
	}

	static async getItems(params?: Partial<ItemsQueryParams>) {
		return await ApiClient.get<PaginatedResponseType<ItemType[]>>(
			'/api/items',
			params as Record<string, unknown>
		);
	}

	static async getItem(id: string) {
		return await ApiClient.get<ItemType>(`/api/items/${id}`);
	}

	static async createItem(data: CreateItemInput, type: string) {
		return await ApiClient.post<{ message: string }>(
			`/api/items/${type === 'SERVICE' ? 'services' : 'items'}`,
			data
		);
	}

	static async updateItem(id: string, data: Partial<CreateItemInput>) {
		return await ApiClient.patch<{ message: string }>(`/api/items/${id}`, data);
	}

	static async approveItem(id: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/items/${id}/approve`
		);
	}

	static async rejectItem(id: string, reason: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/items/${id}/reject`,
			{ reason }
		);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/items/${id}/toggle-active`
		);
	}

	static async removeItem(id: string) {
		return await ApiClient.delete<{ message: string }>(`/api/items/${id}`);
	}

	static async exportExcel(params?: Partial<ItemsQueryParams>): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/items/export',
			params,
			responseType: 'blob',
		});
	}

	static async uploadItems(formData: FormData, type: string) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>(
			`/api/items/${type === 'SERVICE' ? 'services' : 'items'}/upload`,
			formData
		);
	}
}
