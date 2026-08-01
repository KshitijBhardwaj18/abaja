import type {
	InboxDetail,
	InboxHandler,
	InboxListResponse,
	InboxRfqOption,
	InboxRfqSupplierOption,
	ReplyPayload,
	SentDetail,
	SentListResponse,
	UpdateInboxPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';
import { downloadBlob } from '@/lib/download-blob';

export type InboxQueryParams = {
	page?: number;
	limit?: number;
	search?: string;
	tag?: string;
	box?: 'sent';
	requisitionId?: string;
	supplierIds?: string[];
	handlerIds?: string[];
	dateFrom?: string;
	dateTo?: string;
};

export class InboxService {
	static async getInbox(params: InboxQueryParams) {
		return await ApiClient.get<InboxListResponse>(
			'/api/inbox',
			params as Record<string, unknown>
		);
	}

	static async getSent(params: InboxQueryParams) {
		return await ApiClient.get<SentListResponse>(
			'/api/inbox/sent',
			params as Record<string, unknown>
		);
	}

	static async getHandlers() {
		return await ApiClient.get<InboxHandler[]>('/api/inbox/handlers');
	}

	static async getRfqOptions(search?: string) {
		return await ApiClient.get<InboxRfqOption[]>(
			'/api/inbox/options/rfqs',
			search ? { search } : undefined
		);
	}

	static async getRfqSupplierOptions(rfqId: string) {
		return await ApiClient.get<InboxRfqSupplierOption[]>(
			`/api/inbox/options/rfqs/${rfqId}/suppliers`
		);
	}

	static async getDetail(id: string, params?: InboxQueryParams) {
		return await ApiClient.get<InboxDetail>(
			`/api/inbox/${id}`,
			params as Record<string, unknown>
		);
	}

	static async getSentDetail(id: string, params?: InboxQueryParams) {
		return await ApiClient.get<SentDetail>(
			`/api/inbox/sent/${id}`,
			params as Record<string, unknown>
		);
	}

	static async update(id: string, data: UpdateInboxPayload) {
		return await ApiClient.patch<{ message: string }>(`/api/inbox/${id}`, data);
	}

	static async reply(id: string, data: ReplyPayload) {
		return await ApiClient.post<{ message: string }>(
			`/api/inbox/${id}/reply`,
			data
		);
	}

	static async discardDraft(id: string) {
		return await ApiClient.post<{ message: string }>(
			`/api/inbox/${id}/draft/discard`,
			{}
		);
	}

	static async downloadAttachment(
		id: string,
		attachmentId: string,
		fileName: string
	) {
		const blob = await ApiClient.request<Blob>({
			method: 'GET',
			url: `/api/inbox/${id}/attachments/${attachmentId}`,
			responseType: 'blob',
		});
		downloadBlob(blob, fileName);
	}
}
