import type { ImportDocumentItem } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class ImportDocumentsService {
	static async getAll() {
		return ApiClient.get<ImportDocumentItem[]>('/api/import-documents/all');
	}
}
