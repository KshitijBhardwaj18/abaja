import type { SaveFreightQuotePayload } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FreightRfqService } from '@/services/freight-rfq.service';
import { SHIPMENTS_QUERY_KEY } from './shipments.query';

export const FREIGHT_RFQ_QUERY_KEY = {
	detail: (freightRequestId: string) =>
		['freight-rfq', 'detail', freightRequestId] as const,
	comparison: (freightRequestId: string) =>
		['freight-rfq', 'comparison', freightRequestId] as const,
};

export const useFreightRfqDetailQuery = (freightRequestId: string) => {
	return useQuery({
		queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
		queryFn: () => FreightRfqService.getDetail(freightRequestId),
		enabled: !!freightRequestId,
	});
};

export const useAddForwardersMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierIds: string[]) =>
			FreightRfqService.addForwarders(freightRequestId, supplierIds),
		onSuccess: () => {
			toast.success('Forwarders added');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRemoveForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (freightRequestSupplierId: string) =>
			FreightRfqService.removeForwarder(freightRequestSupplierId),
		onSuccess: () => {
			toast.success('Forwarder removed');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSendFreightRfqMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierIds: string[]) =>
			FreightRfqService.sendRfq(freightRequestId, supplierIds),
		onSuccess: () => {
			toast.success('RFQ sent to forwarders');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSaveFreightQuoteMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			freightRequestSupplierId,
			data,
		}: {
			freightRequestSupplierId: string;
			data: SaveFreightQuotePayload;
		}) => FreightRfqService.saveQuote(freightRequestSupplierId, data),
		onSuccess: () => {
			toast.success('Quote saved');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useFreightQuoteComparisonQuery = (freightRequestId: string) => {
	return useQuery({
		queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
		queryFn: () => FreightRfqService.getQuoteComparison(freightRequestId),
		enabled: !!freightRequestId,
	});
};

export const useAwardForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierId: string) =>
			FreightRfqService.awardForwarder(freightRequestId, supplierId),
		onSuccess: () => {
			toast.success('Forwarder confirmed');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSendReminderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (freightRequestSupplierIds: string[]) =>
			FreightRfqService.sendReminder(
				freightRequestId,
				freightRequestSupplierIds
			),
		onSuccess: (data) => {
			toast.success(
				`Reminder sent to ${data.reminded} forwarder${data.reminded > 1 ? 's' : ''}`
			);
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUnawardForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => FreightRfqService.unawardForwarder(freightRequestId),
		onSuccess: () => {
			toast.success('Forwarder unawarded');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
