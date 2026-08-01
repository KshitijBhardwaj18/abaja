import { FreightPoActionEnum } from '@repo/enums';
import type {
	FreightPoDetailType,
	FreightPoListResponse,
	FreightPoTransitionResult,
	SaveFreightPoPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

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
		return ApiClient.get<FreightPoDetailType>(`/api/freight-po/detail/${id}`);
	}

	static async saveFreightPo(id: string, data: SaveFreightPoPayload) {
		return ApiClient.patch<{ saved: boolean }>(
			`/api/freight-po/detail/${id}`,
			data
		);
	}

	static async cancelPo(id: string) {
		return ApiClient.delete<FreightPoTransitionResult>(`/api/freight-po/${id}`);
	}

	static async deletePo(id: string) {
		return ApiClient.delete<{ removed: boolean }>(
			`/api/freight-po/${id}/remove`
		);
	}

	static async transition(
		poId: string,
		action: FreightPoActionEnum,
		reason?: string
	) {
		const endpoints: Record<FreightPoActionEnum, string> = {
			[FreightPoActionEnum.SUBMIT]: 'submit',
			[FreightPoActionEnum.RESUBMIT]: 'resubmit',
			[FreightPoActionEnum.APPROVE]: 'approve',
			[FreightPoActionEnum.RETURN]: 'return',
			[FreightPoActionEnum.SEND]: 'send',
			[FreightPoActionEnum.ACKNOWLEDGE]: 'acknowledge',
		};

		const body = action === FreightPoActionEnum.RETURN ? { reason } : {};

		return ApiClient.post<FreightPoTransitionResult>(
			`/api/freight-po/${poId}/${endpoints[action]}`,
			body
		);
	}
}
