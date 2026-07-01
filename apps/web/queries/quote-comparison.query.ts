import { AwardedStatusEnum } from '@repo/enums';
import type { AwardLineItemPayload, QuoteComparisonType } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { QuoteComparisonService } from '@/services/quote-comparison.service';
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
											? AwardedStatusEnum.PENDING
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
		},
	});
};

export const useApproveAwardMutation = (
	rfqId: string,
	requisitionId: string
) => {
	const queryClient = useQueryClient();
	const queryKey = QUOTE_COMPARISON_QUERY_KEY.byRfq(rfqId);

	return useMutation({
		mutationFn: ({ lineItemId }: { lineItemId: string }) =>
			QuoteComparisonService.approveAward(rfqId, lineItemId),
		onMutate: async ({ lineItemId }) => {
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<QuoteComparisonType>(queryKey);
			queryClient.setQueryData<QuoteComparisonType>(queryKey, (old) => {
				if (!old) return old;
				return {
					...old,
					lineItems: old.lineItems.map((l) =>
						l.id === lineItemId
							? { ...l, awardedStatus: AwardedStatusEnum.APPROVED }
							: l
					),
				};
			});
			return { previous };
		},
		onSuccess: () => {
			toast.success('Award approved');
		},
		onError: (error: Error, _vars, context) => {
			if (context?.previous)
				queryClient.setQueryData(queryKey, context.previous);
			toast.error(error.message);
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey });
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
		},
	});
};

export const useRejectAwardMutation = (
	rfqId: string,
	requisitionId: string
) => {
	const queryClient = useQueryClient();
	const queryKey = QUOTE_COMPARISON_QUERY_KEY.byRfq(rfqId);

	return useMutation({
		mutationFn: ({
			lineItemId,
			reason,
		}: {
			lineItemId: string;
			reason: string;
		}) => QuoteComparisonService.rejectAward(rfqId, lineItemId, reason),
		onMutate: async ({ lineItemId, reason }) => {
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
									awardedStatus: AwardedStatusEnum.NONE,
									rewardedSupplierId: null,
									rejectionReason: reason,
								}
							: l
					),
				};
			});
			return { previous };
		},
		onSuccess: () => {
			toast.success('Award rejected');
		},
		onError: (error: Error, _vars, context) => {
			if (context?.previous)
				queryClient.setQueryData(queryKey, context.previous);
			toast.error(error.message);
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey });
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
		},
	});
};
