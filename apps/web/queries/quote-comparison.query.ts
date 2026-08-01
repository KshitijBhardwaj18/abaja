import { AwardedStatusEnum } from '@repo/enums';
import type { AwardLineItemPayload, QuoteComparisonType } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { QuoteComparisonService } from '@/services/quote-comparison.service';
import { REQUISITIONS_QUERY_KEY } from './requisitions.query';
import { RFQ_QUERY_KEY } from './rfq.query';

export const QUOTE_COMPARISON_QUERY_KEY = {
	all: ['quote-comparison'] as const,
	byRfq: (rfqId: string) =>
		[...QUOTE_COMPARISON_QUERY_KEY.all, 'rfq', rfqId] as const,
};

export const useQuoteComparisonQuery = (rfqId: string, enabled = true) => {
	return useQuery({
		queryKey: QUOTE_COMPARISON_QUERY_KEY.byRfq(rfqId),
		queryFn: () => QuoteComparisonService.getComparison(rfqId),
		enabled: !!rfqId && enabled,
	});
};

export const useAwardLineItemMutation = (
	rfqId: string,
	requisitionId: string
) => {
	const queryClient = useQueryClient();
	const queryKey = QUOTE_COMPARISON_QUERY_KEY.byRfq(rfqId);

	return useMutation({
		mutationFn: ({
			lineItemId,
			data,
		}: {
			lineItemId: string;
			data: AwardLineItemPayload;
		}) => QuoteComparisonService.awardLineItem(rfqId, lineItemId, data),
		// Optimistic update: immediately reflect the new rewardedSupplierId in the cache
		// so the card highlights without waiting for the server round-trip.
		onMutate: async ({ lineItemId, data }) => {
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<QuoteComparisonType>(queryKey);
			queryClient.setQueryData<QuoteComparisonType>(queryKey, (old) => {
				if (!old) return old;
				return {
					...old,
					lineItems: old.lineItems.map((l) =>
						l.id === lineItemId
							? {
									...l,
									rewardedSupplierId: data.rfqSupplierId,
									awardedStatus:
										data.rfqSupplierId !== null
											? AwardedStatusEnum.APPROVED
											: AwardedStatusEnum.NONE,
									rejectionReason: null,
								}
							: l
					),
				};
			});
			return { previous };
		},
		onError: (error: Error, _vars, context) => {
			// Roll back optimistic update on failure
			if (context?.previous) {
				queryClient.setQueryData(queryKey, context.previous);
			}
			toast.error(error.message);
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey });
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
			queryClient.invalidateQueries({
				queryKey: REQUISITIONS_QUERY_KEY.detail(requisitionId),
			});
		},
	});
};
