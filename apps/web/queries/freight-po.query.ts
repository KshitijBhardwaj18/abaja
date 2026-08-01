import { FREIGHT_PO_ACTION_MESSAGES } from '@repo/constants';
import type { FreightPoActionEnum } from '@repo/enums';
import type { SaveFreightPoPayload } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FreightPoService } from '@/services/freight-po.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';
import { SHIPMENTS_QUERY_KEY } from './shipments.query';

export const FREIGHT_PO_QUERY_KEY = {
	list: (freightRequestId: string) => ['freight-po', freightRequestId] as const,
	detail: (id: string) => ['freight-po', 'detail', id] as const,
};

export const useFreightPosQuery = (freightRequestId: string) => {
	return useQuery({
		queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
		queryFn: () => FreightPoService.getFreightPos(freightRequestId),
		enabled: !!freightRequestId,
	});
};

export const useCreateFreightPoMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (itemIds: string[]) =>
			FreightPoService.createFreightPo(freightRequestId, itemIds),
		onSuccess: (data) => {
			toast.success(data?.message ?? 'Freight PO created');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useFreightPoDetailQuery = (id: string) => {
	return useQuery({
		queryKey: FREIGHT_PO_QUERY_KEY.detail(id),
		queryFn: () => FreightPoService.getFreightPoById(id),
		enabled: !!id,
	});
};

export const useSaveFreightPoMutation = (
	freightRequestId: string,
	poId: string
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: SaveFreightPoPayload) =>
			FreightPoService.saveFreightPo(poId, data),
		onSuccess: () => {
			toast.success('Changes saved');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.detail(poId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useFreightPoTransitionMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			poId,
			action,
			reason,
		}: {
			poId: string;
			action: FreightPoActionEnum;
			reason?: string;
		}) => FreightPoService.transition(poId, action, reason),
		onSuccess: (_data, variables) => {
			toast.success(FREIGHT_PO_ACTION_MESSAGES[variables.action]);
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.detail(variables.poId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCancelFreightPoMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (poId: string) => FreightPoService.cancelPo(poId),
		onSuccess: () => {
			toast.success('Purchase order cancelled');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteFreightPoMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (poId: string) => FreightPoService.deletePo(poId),
		onSuccess: () => {
			toast.success('Purchase order removed');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_PO_QUERY_KEY.list(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
