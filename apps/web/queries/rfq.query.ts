import type { LogQuotePayload, SendRfqPayload } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { RfqService } from '@/services/rfq.service';
import { QUOTE_COMPARISON_QUERY_KEY } from './quote-comparison.query';

export const RFQ_QUERY_KEY = {
	all: ['rfq'] as const,
	byRequisition: (requisitionId: string) =>
		[...RFQ_QUERY_KEY.all, 'requisition', requisitionId] as const,
	suppliers: (rfqId: string) =>
		[...RFQ_QUERY_KEY.all, rfqId, 'suppliers'] as const,
};

export const useRfqByRequisitionQuery = (
	requisitionId: string,
	enabled = true
) => {
	return useQuery({
		queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
		queryFn: () => RfqService.getRfqByRequisitionId(requisitionId),
		enabled: !!requisitionId && enabled,
	});
};

export const useRfqSuppliersQuery = (rfqId: string, enabled = true) => {
	return useQuery({
		queryKey: RFQ_QUERY_KEY.suppliers(rfqId),
		queryFn: () => RfqService.getSuppliersForRfq(rfqId),
		enabled: !!rfqId && enabled,
	});
};

export const useCreateRfqMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			rfqDueDate,
		}: {
			requisitionId: string;
			rfqDueDate: string;
		}) => RfqService.createRfq({ requisitionId, rfqDueDate }),
		onSuccess: (_, { requisitionId }) => {
			toast.success('RFQ created successfully');
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateRfqDueDateMutation = (requisitionId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			rfqId,
			rfqDueDate,
		}: {
			rfqId: string;
			rfqDueDate: string;
		}) => RfqService.updateDueDate(rfqId, rfqDueDate),
		onSuccess: () => {
			toast.success('Due date updated');
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSendToSuppliersMutation = (requisitionId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ rfqId, data }: { rfqId: string; data: SendRfqPayload }) =>
			RfqService.sendToSuppliers(rfqId, data),
		onSuccess: (_, variables) => {
			toast.success('RFQ sent to suppliers');
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.suppliers(variables.rfqId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useAddDraftSuppliersMutation = (requisitionId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			rfqId,
			supplierIds,
		}: {
			rfqId: string;
			supplierIds: string[];
		}) => RfqService.addDraftSuppliers(rfqId, supplierIds),
		onSuccess: (_, { supplierIds }) => {
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
			toast.success(
				supplierIds.length === 1
					? '1 supplier added'
					: `${supplierIds.length} suppliers added`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useLogQuoteMutation = (
	requisitionId: string,
	mode: 'create' | 'edit' = 'create',
	rfqId?: string
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			rfqId: mutationRfqId,
			rfqSupplierId,
			data,
		}: {
			rfqId: string;
			rfqSupplierId: string;
			data: LogQuotePayload;
		}) => RfqService.logQuote(mutationRfqId, rfqSupplierId, data),
		onSuccess: (_, variables) => {
			toast.success(
				mode === 'edit'
					? 'Quote updated successfully'
					: 'Quote logged successfully'
			);
			queryClient.invalidateQueries({
				queryKey: RFQ_QUERY_KEY.byRequisition(requisitionId),
			});
			const resolvedRfqId = rfqId ?? variables.rfqId;
			queryClient.invalidateQueries({
				queryKey: QUOTE_COMPARISON_QUERY_KEY.byRfq(resolvedRfqId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useEditQuoteMutation = (requisitionId: string, rfqId?: string) =>
	useLogQuoteMutation(requisitionId, 'edit', rfqId);
