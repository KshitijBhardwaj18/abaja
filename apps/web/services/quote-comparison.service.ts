import type { AwardLineItemPayload, QuoteComparisonType } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class QuoteComparisonService {
	static async getComparison(rfqId: string): Promise<QuoteComparisonType> {
		return ApiClient.get<QuoteComparisonType>(
			`/api/quote-comparison/rfq/${rfqId}`
		);
	}

	static async awardLineItem(
		rfqId: string,
		lineItemId: string,
		data: AwardLineItemPayload
	): Promise<void> {
		return ApiClient.patch<void>(
			`/api/quote-comparison/rfq/${rfqId}/line-items/${lineItemId}/award`,
			data
		);
	}
}
