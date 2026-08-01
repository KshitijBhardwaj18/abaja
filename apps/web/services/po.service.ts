import { type CreateGrnInput } from '@repo/schemas';
import type {
	CreatePurchaseOrderInput,
	PurchaseOrderType,
	ShipmentPo,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

type AwardedSupplier = {
	rfqSupplierId: string;
	supplier: { id: string; name: string; code: string };
};

export class PoService {
	static async getPosForShipments() {
		return await ApiClient.get<ShipmentPo[]>('/api/po');
	}

	static async getPosForBilling() {
		return await ApiClient.get<ShipmentPo[]>('/api/po/for-billing');
	}

	static async getAwardedSuppliers(requestId: string) {
		return await ApiClient.get<AwardedSupplier[]>(
			`/api/po/${requestId}/suppliers`
		);
	}

	static async createPo(requestId: string, supplierId: string) {
		return await ApiClient.post<PurchaseOrderType>(
			`/api/po/${requestId}/suppliers/${supplierId}/po`
		);
	}

	static async createLocalPo(
		requestId: string,
		lineIds: string[],
		purchaseType?: 'LOCAL' | 'IMPORT'
	) {
		return await ApiClient.post<PurchaseOrderType>(
			`/api/po/${requestId}/local-po`,
			{ lineIds, ...(purchaseType && { purchaseType }) }
		);
	}

	static async getPurchaseOrder(poId: string) {
		return await ApiClient.get<PurchaseOrderType>(`/api/po/${poId}`);
	}

	static async updatePurchaseOrder(
		poId: string,
		data: Partial<CreatePurchaseOrderInput>
	) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}`, data);
	}

	static async submitForSignOff(poId: string) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}/submit`);
	}

	static async resubmitToPh(poId: string) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}/resubmit`);
	}

	static async approvePo(poId: string) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}/approve`);
	}

	static async returnPo(poId: string, reason: string) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}/return`, {
			reason,
		});
	}

	static async sendToSupplier(poId: string) {
		return await ApiClient.patch<PurchaseOrderType>(`/api/po/${poId}/send`);
	}

	static async deletePo(poId: string) {
		return await ApiClient.delete<{ id: string; requisitionId: string }>(
			`/api/po/${poId}`
		);
	}

	static async createGrn(poId: string, data: CreateGrnInput) {
		return await ApiClient.post(`/api/po/${poId}/grn`, data);
	}
}
