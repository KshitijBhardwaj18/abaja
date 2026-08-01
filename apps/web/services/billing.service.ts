import type {
	CreateSupplierInvoiceInput,
	PaginatedResponseType,
	SupplierInvoiceQueryParams,
	SupplierInvoiceType,
	UpdateSupplierInvoiceInput,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class BillingService {
	static async getInvoices(params?: Partial<SupplierInvoiceQueryParams>) {
		return ApiClient.get<PaginatedResponseType<SupplierInvoiceType[]>>(
			'/api/billing',
			params as Record<string, unknown>
		);
	}

	static async getInvoiceById(id: string) {
		return ApiClient.get<SupplierInvoiceType>(`/api/billing/${id}`);
	}

	static async createInvoice(data: CreateSupplierInvoiceInput) {
		return ApiClient.post<{ message: string; id: string }>(
			'/api/billing',
			data
		);
	}

	static async updateInvoice(id: string, data: UpdateSupplierInvoiceInput) {
		return ApiClient.patch<{ message: string }>(`/api/billing/${id}`, data);
	}

	static async deleteInvoice(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/billing/${id}`);
	}

	static async closeInvoice(id: string) {
		return ApiClient.patch<{ message: string }>(`/api/billing/${id}/close`);
	}

	static async closeInvoiceAccounts(id: string) {
		return ApiClient.patch<{ message: string }>(
			`/api/billing/${id}/close-accounts`
		);
	}

	static async reopenInvoice(id: string) {
		return ApiClient.patch<{ message: string }>(`/api/billing/${id}/reopen`);
	}
}
