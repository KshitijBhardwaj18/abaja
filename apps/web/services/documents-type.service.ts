import type {
	CreateDocumentTypeInput,
	DocumentTypeQueryParams,
	DocumentTypeStats,
	DocumentTypeType,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class DocumentsTypeService {
	static async getStats() {
		return ApiClient.get<DocumentTypeStats>('/api/document-types/stats');
	}

	static async getAll() {
		return ApiClient.get<DocumentTypeType[]>('/api/document-types/all');
	}

	static async getById(id: string) {
		return ApiClient.get<DocumentTypeType>(`/api/document-types/${id}`);
	}

	static async getDocuments(params?: Partial<DocumentTypeQueryParams>) {
		return ApiClient.get<PaginatedResponseType<DocumentTypeType[]>>(
			'/api/document-types',
			params as Record<string, unknown>
		);
	}

	static async create(data: CreateDocumentTypeInput) {
		return ApiClient.post<DocumentTypeType>('/api/document-types', data);
	}

	static async update(id: string, data: Partial<CreateDocumentTypeInput>) {
		return ApiClient.patch<DocumentTypeType>(`/api/document-types/${id}`, data);
	}

	static async toggleActive(id: string) {
		return ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/document-types/${id}/toggle-active`
		);
	}

	static async remove(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/document-types/${id}`);
	}

	static async exportExcel(
		params?: Partial<DocumentTypeQueryParams>
	): Promise<Blob> {
		return ApiClient.request<Blob>({
			method: 'GET',
			url: '/api/document-types/export',
			params,
			responseType: 'blob',
		});
	}

	static async upload(formData: FormData) {
		return ApiClient.post<{
			created: number;
			updated: number;
			message: string;
		}>('/api/document-types/upload', formData);
	}
}
