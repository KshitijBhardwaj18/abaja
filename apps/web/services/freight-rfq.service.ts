import type {
	FreightQuoteComparisonType,
	FreightQuoteField,
	FreightRfqDetailType,
	SaveFieldValuesPayload,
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

	static async addQuoteField(freightRequestId: string, name: string) {
		return ApiClient.post<FreightQuoteField>(
			`/api/freight-rfq/${freightRequestId}/quote-fields`,
			{ name }
		);
	}

	static async renameQuoteField(fieldId: string, name: string) {
		return ApiClient.patch<FreightQuoteField>(
			`/api/freight-rfq/quote-fields/${fieldId}`,
			{ name }
		);
	}

	static async deleteQuoteField(fieldId: string) {
		return ApiClient.delete<{ deleted: boolean }>(
			`/api/freight-rfq/quote-fields/${fieldId}`
		);
	}

	static async saveFieldValues(
		freightRequestSupplierId: string,
		data: SaveFieldValuesPayload
	) {
		return ApiClient.patch<{ saved: boolean }>(
			`/api/freight-rfq/forwarder/${freightRequestSupplierId}/field-values`,
			data
		);
	}

	static async unawardForwarder(freightRequestId: string) {
		return ApiClient.post(`/api/freight-rfq/${freightRequestId}/unaward`, {});
	}
}
