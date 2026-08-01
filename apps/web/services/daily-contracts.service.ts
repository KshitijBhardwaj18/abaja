import type {
	CreateDailyContractInput,
	DailyContractItemType,
	DailyContractListItem,
	DailyContractQueryParams,
	DailyContractSummary,
	DailyContractType,
	LogDailyContractItemInput,
	PaginatedResponseType,
	UpdateDailyContractInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class DailyContractsService {
	static async getDailyContracts(params?: Partial<DailyContractQueryParams>) {
		return ApiClient.get<PaginatedResponseType<DailyContractListItem[]>>(
			'/api/daily-contracts',
			params as Record<string, unknown>
		);
	}

	static async getSummary(id: string) {
		return ApiClient.get<DailyContractSummary>(
			`/api/daily-contracts/${id}/summary`
		);
	}

	static async getDailyContractById(id: string) {
		return ApiClient.get<DailyContractType>(`/api/daily-contracts/${id}`);
	}

	static async createDailyContract(data: CreateDailyContractInput) {
		return ApiClient.post<{ message: string }>('/api/daily-contracts', data);
	}

	static async updateDailyContract(id: string, data: UpdateDailyContractInput) {
		return ApiClient.patch<{ message: string }>(
			`/api/daily-contracts/${id}`,
			data
		);
	}

	static async deleteDailyContract(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/daily-contracts/${id}`);
	}

	static async logItem(
		dailyContractId: string,
		data: LogDailyContractItemInput
	) {
		return ApiClient.post<DailyContractItemType>(
			`/api/daily-contracts/${dailyContractId}/items`,
			data
		);
	}

	static async exportExcel(
		params?: Partial<DailyContractQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/daily-contracts/export',
			params,
			responseType: 'blob',
		});
	}
}
