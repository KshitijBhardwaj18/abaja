import type {
	CashPurchaseListItem,
	CashPurchaseQueryParams,
	CashPurchaseType,
	CreateCashPurchaseInput,
	PaginatedResponseType,
	UpdateCashPurchaseInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class CashPurchasesService {
	static async getCashPurchases(params?: Partial<CashPurchaseQueryParams>) {
		return ApiClient.get<PaginatedResponseType<CashPurchaseListItem[]>>(
			'/api/cash-purchases',
			params as Record<string, unknown>
		);
	}

	static async getCashPurchaseById(id: string) {
		return ApiClient.get<CashPurchaseType>(`/api/cash-purchases/${id}`);
	}

	static async createCashPurchase(
		data: CreateCashPurchaseInput,
		receipt?: File | null
	) {
		const formData = new FormData();
		formData.append('data', JSON.stringify(data));
		if (receipt) {
			formData.append('receipt', receipt);
		}
		return ApiClient.post<{ message: string }>('/api/cash-purchases', formData);
	}

	static async updateCashPurchase(
		id: string,
		data: UpdateCashPurchaseInput & { removeReceipt?: boolean },
		receipt?: File | null
	) {
		const formData = new FormData();
		formData.append('data', JSON.stringify(data));
		if (receipt) {
			formData.append('receipt', receipt);
		}
		return ApiClient.patch<{ message: string }>(
			`/api/cash-purchases/${id}`,
			formData
		);
	}

	static async deleteCashPurchase(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/cash-purchases/${id}`);
	}

	static async exportExcel(
		params?: Partial<CashPurchaseQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/cash-purchases/export',
			params,
			responseType: 'blob',
		});
	}
}
