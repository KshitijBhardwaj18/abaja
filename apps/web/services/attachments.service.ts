import { ApiClient } from '@/lib/api-client';

export interface RequisitionAttachmentType {
	id: string;
	requisitionId: string;
	itemId: string | null;
	type: string;
	url: string;
	key: string;
	name: string;
	createdAt: string;
	updatedAt: string;
}

export class AttachmentsService {
	static async uploadRequisitionAttachments(
		requisitionId: string,
		files: File[],
		itemIds?: (string | null)[]
	) {
		const formData = new FormData();
		for (const file of files) {
			formData.append('files', file);
		}
		if (itemIds) {
			formData.append('itemIds', JSON.stringify(itemIds));
		}

		return ApiClient.post<RequisitionAttachmentType[]>(
			`/api/attachments/requisition/${requisitionId}`,
			formData
		);
	}

	static async uploadOrganisationDocument(
		organisationId: string,
		field: 'headerUrl' | 'footerUrl' | 'stampUrl',
		file: File
	) {
		const formData = new FormData();
		formData.append('file', file);
		return ApiClient.post<{ url: string }>(
			`/api/attachments/organisation/${organisationId}/${field}`,
			formData
		);
	}

	static async deleteOrganisationDocument(
		organisationId: string,
		field: 'headerUrl' | 'footerUrl' | 'stampUrl'
	) {
		return ApiClient.request<{ message: string }>({
			method: 'DELETE',
			url: `/api/attachments/organisation/${organisationId}/${field}`,
		});
	}

	static async uploadPermitAttachment(permitId: string, file: File) {
		const formData = new FormData();
		formData.append('files', file);
		return ApiClient.post<{ url: string }>(
			`/api/attachments/permit/${permitId}`,
			formData
		);
	}

	static async deletePermitAttachments(
		permitId: string,
		attachmentIds: string[]
	) {
		return ApiClient.request<{ message: string }>({
			method: 'DELETE',
			url: `/api/attachments/permit/${permitId}`,
			data: { attachmentIds },
		});
	}

	static async uploadExemptionAttachment(exemptionId: string, file: File) {
		const formData = new FormData();
		formData.append('files', file);
		return ApiClient.post<{ url: string }>(
			`/api/attachments/exemption/${exemptionId}`,
			formData
		);
	}

	static async deleteExemptionAttachments(
		exemptionId: string,
		attachmentIds: string[]
	) {
		return ApiClient.request<{ message: string }>({
			method: 'DELETE',
			url: `/api/attachments/exemption/${exemptionId}`,
			data: { attachmentIds },
		});
	}

	static async deleteRequisitionAttachments(
		requisitionId: string,
		documentIds: string[]
	) {
		return ApiClient.request<{ message: string }>({
			method: 'DELETE',
			url: `/api/attachments/requisition/${requisitionId}`,
			data: { documentIds },
		});
	}

	static async uploadSupplierInvoicePaymentAttachment(
		paymentId: string,
		file: File
	) {
		const formData = new FormData();
		formData.append('file', file);
		return ApiClient.post<{
			url: string;
			meta: { name: string; type: string; size: number };
		}>(`/api/attachments/supplier-invoice-payment/${paymentId}`, formData);
	}

	static async deleteSupplierInvoicePaymentAttachment(paymentId: string) {
		return ApiClient.request<{ message: string }>({
			method: 'DELETE',
			url: `/api/attachments/supplier-invoice-payment/${paymentId}`,
		});
	}
}
