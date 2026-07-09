import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FreightPoService } from '@/services/freight-po.service';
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
