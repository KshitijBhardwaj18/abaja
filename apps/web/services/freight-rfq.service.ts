import type {
	FreightQuoteComparisonType,
	FreightRfqDetailType,
	SaveFreightQuotePayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class FreightRfqService {
	static async getDetail(freightRequestId: string) {
		return ApiClient.get<FreightRfqDetailType>(
			`/api/freight-rfq/${freightRequestId}`
		);
	}

	static async addForwarders(freightRequestId: string, supplierIds: string[]) {
		return ApiClient.post<{ added: number }>(
			`/api/freight-rfq/${freightRequestId}/forwarders`,
			{ supplierIds }
		);
	}

	static async removeForwarder(freightRequestSupplierId: string) {
		return ApiClient.delete<{ removed: boolean }>(
			`/api/freight-rfq/forwarder/${freightRequestSupplierId}`
		);
	}

	static async sendRfq(freightRequestId: string, supplierIds: string[]) {
		return ApiClient.post<{ sent: boolean }>(
			`/api/freight-rfq/${freightRequestId}/send`,
			{ supplierIds }
		);
	}

	static async saveQuote(
		freightRequestSupplierId: string,
		data: SaveFreightQuotePayload
	) {
		return ApiClient.patch(
			`/api/freight-rfq/forwarder/${freightRequestSupplierId}/quote`,
			data
		);
	}

	static async getQuoteComparison(freightRequestId: string) {
		return ApiClient.get<FreightQuoteComparisonType>(
			`/api/freight-rfq/${freightRequestId}/comparison`
		);
	}

	static async awardForwarder(freightRequestId: string, supplierId: string) {
		return ApiClient.post(
			`/api/freight-rfq/${freightRequestId}/award/${supplierId}`,
			{}
		);
	}

	static async sendReminder(
		freightRequestId: string,
		freightRequestSupplierIds: string[]
	) {
		return ApiClient.post<{ reminded: number }>(
			`/api/freight-rfq/${freightRequestId}/send-reminder`,
			{ freightRequestSupplierIds }
		);
	}

	static async unawardForwarder(freightRequestId: string) {
		return ApiClient.post(`/api/freight-rfq/${freightRequestId}/unaward`, {});
	}
}
