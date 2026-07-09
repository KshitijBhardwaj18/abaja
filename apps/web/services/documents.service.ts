import type { DocumentRecord, PaginatedResponseType } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class DocumentsService {
	static async getDocuments(
		category: string,
		referenceId: string,
		params?: { page?: number; limit?: number }
	) {
		return ApiClient.get<PaginatedResponseType<DocumentRecord[]>>(
			`/api/documents/${category}/${referenceId}`,
			params as Record<string, unknown>
		);
	}

	static async createDocument(data: FormData) {
		return ApiClient.post<{ message: string }>('/api/documents', data);
	}

	static async updateDocument(id: string, data: FormData) {
		return ApiClient.patch<{ message: string }>(`/api/documents/${id}`, data);
	}

	static async deleteDocument(id: string) {
		return ApiClient.delete<{ message: string }>(`/api/documents/${id}`);
	}
}
