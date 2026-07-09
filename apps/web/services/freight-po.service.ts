import type { FreightPoType } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export type FreightPoCargoItem = {
	id: string;
	description: string;
	quantity: number;
	uom: string | null;
	assignedPoId: string | null;
};

export type FreightPoListResponse = {
	pos: FreightPoType[];
	cargoItems: FreightPoCargoItem[];
};

export class FreightPoService {
	static async getFreightPos(freightRequestId: string) {
		return ApiClient.get<FreightPoListResponse>(
			`/api/freight-po/${freightRequestId}`
		);
	}

	static async createFreightPo(freightRequestId: string, itemIds: string[]) {
		return ApiClient.post<{ message: string }>(
			`/api/freight-po/${freightRequestId}`,
			{ itemIds }
		);
	}

	static async getFreightPoById(id: string) {
		return ApiClient.get<FreightPoType>(`/api/freight-po/detail/${id}`);
	}
}
