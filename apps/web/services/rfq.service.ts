import type {
	CreateRfqPayload,
	EligibleSupplierType,
	LogQuotePayload,
	RfqType,
	SendRfqPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class RfqService {
	static async getRfqByRequisitionId(requisitionId: string) {
		return await ApiClient.get<RfqType>(
			`/api/rfq/requisition/${requisitionId}`
		);
	}

	static async getSuppliersForRfq(rfqId: string) {
		return await ApiClient.get<EligibleSupplierType[]>(
			`/api/rfq/${rfqId}/suppliers`
		);
	}

	static async createRfq(data: CreateRfqPayload) {
		return await ApiClient.post<{ message: string }>('/api/rfq', data);
	}

	static async updateDueDate(rfqId: string, rfqDueDate: string) {
		return await ApiClient.patch<{ message: string }>(
			`/api/rfq/${rfqId}/due-date`,
			{
				rfqDueDate,
			}
		);
	}

	static async sendToSuppliers(rfqId: string, data: SendRfqPayload) {
		return await ApiClient.post<{ message: string }>(
			`/api/rfq/${rfqId}/send`,
			data
		);
	}

	static async addDraftSuppliers(rfqId: string, supplierIds: string[]) {
		return await ApiClient.post<{ message: string }>(
			`/api/rfq/${rfqId}/draft-suppliers`,
			{ supplierIds }
		);
	}

	static async logQuote(
		rfqId: string,
		rfqSupplierId: string,
		data: LogQuotePayload
	) {
		return await ApiClient.post<{ message: string }>(
			`/api/rfq/${rfqId}/suppliers/${rfqSupplierId}/quote`,
			data
		);
	}
}
