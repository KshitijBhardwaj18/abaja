import type {
	CreateDesignationInput,
	DesignationType,
	PaginatedRequestType,
	PaginatedResponseType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class DesignationsService {
	static async getAllDesignations() {
		return await ApiClient.get<DesignationType[]>('/api/designation/all');
	}

	static async getDesignations(params?: Partial<PaginatedRequestType>) {
		return await ApiClient.get<PaginatedResponseType<DesignationType[]>>(
			'/api/designation',
			params as Record<string, unknown>
		);
	}

	static async createDesignation(data: CreateDesignationInput) {
		return await ApiClient.post<DesignationType>('/api/designation', data);
	}

	static async updateDesignation(
		designationId: string,
		data: Partial<CreateDesignationInput>
	) {
		return await ApiClient.put<DesignationType>(
			`/api/designation/${designationId}`,
			data
		);
	}
}
