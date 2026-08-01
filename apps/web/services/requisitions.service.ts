import type {
	ApproveRequisitionInput,
	CreateRequisitionPayload,
	PaginatedResponseType,
	ReassignHandlersInput,
	RequisitionFilterOptionsType,
	RequisitionsQueryParams,
	RequisitionType,
	RevisionThreadEntryType,
	UpdateRequisitionPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class RequisitionsService {
	static async getFilterOptions() {
		return await ApiClient.get<RequisitionFilterOptionsType>(
			'/api/requisitions/filter-options'
		);
	}

	static async getRequisitions(params?: RequisitionsQueryParams) {
		return await ApiClient.get<PaginatedResponseType<RequisitionType[]>>(
			'/api/requisitions',
			params as Record<string, unknown>
		);
	}

	static async getRequisitionById(id: string) {
		return await ApiClient.get<RequisitionType>(`/api/requisitions/${id}`);
	}

	static async exportExcel(params?: Partial<RequisitionsQueryParams>) {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/requisitions/export',
			params: params as Record<string, unknown>,
			responseType: 'blob',
		});
	}

	static async createRequisition(data: CreateRequisitionPayload) {
		return await ApiClient.post<{
			message: string;
			id: string;
			lineMap: { tempId: string; id: string }[];
		}>('/api/requisitions', data);
	}

	static async updateRequisition(id: string, data: UpdateRequisitionPayload) {
		return await ApiClient.patch<{
			message: string;
			id: string;
			lineMap: { tempId: string; id: string }[];
		}>(`/api/requisitions/${id}`, data);
	}

	static async getRevisionThreads(id: string) {
		return await ApiClient.get<RevisionThreadEntryType[]>(
			`/api/requisitions/${id}/revision-threads`
		);
	}

	static async duplicateRequisition(id: string) {
		return await ApiClient.post<{ id: string; requisitionNumber: string }>(
			`/api/requisitions/${id}/duplicate`,
			{}
		);
	}

	static async cancelRequisition(id: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/cancel`,
			{}
		);
	}

	static async reSubmitRequisition(id: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/resubmit`,
			{}
		);
	}

	static async approveRequisition(id: string, data?: ApproveRequisitionInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/approve`,
			data ?? {}
		);
	}

	static async reassignHandlers(id: string, data: ReassignHandlersInput) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/reassign-handlers`,
			data
		);
	}

	static async rejectRequisition(id: string, reason: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/reject`,
			{ reason }
		);
	}

	static async requestRevision(id: string, reason: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${id}/request-revision`,
			{ reason }
		);
	}

	static async approveLineItem(requisitionId: string, lineId: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${requisitionId}/lines/${lineId}/approve`,
			{}
		);
	}

	static async returnLineItem(
		requisitionId: string,
		lineId: string,
		reason: string
	) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${requisitionId}/lines/${lineId}/return`,
			{ reason }
		);
	}

	static async addRevisionComment(id: string, comments: string) {
		return await ApiClient.post<{ message: string }>(
			`/api/requisitions/${id}/revision-threads`,
			{ comments }
		);
	}

	static async cancelLineItem(requisitionId: string, lineId: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${requisitionId}/lines/${lineId}/cancel`,
			{}
		);
	}

	static async updateEtaDate(
		requisitionId: string,
		lineId: string,
		etaDate?: string
	) {
		return await ApiClient.patch<{ message: string }>(
			`/api/requisitions/${requisitionId}/lines/${lineId}/eta`,
			{ etaDate }
		);
	}
}
