import type {
	CreateFreightRequestInput,
	ShipmentQueryParams,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { ShipmentsService } from '@/services/shipments.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';

export const SHIPMENTS_QUERY_KEY = {
	all: ['shipments'] as const,
	summary: (id: string) => ['shipments', 'summary', id] as const,
	detail: (id: string) => ['shipments', 'detail', id] as const,
	list: (params?: Partial<ShipmentQueryParams>) =>
		['shipments', 'list', params] as const,
};

export const useShipmentSummaryQuery = (id: string) => {
	return useQuery({
		queryKey: SHIPMENTS_QUERY_KEY.summary(id),
		queryFn: () => ShipmentsService.getSummary(id),
		enabled: !!id,
	});
};

export const useShipmentQuery = (id: string) => {
	return useQuery({
		queryKey: SHIPMENTS_QUERY_KEY.detail(id),
		queryFn: () => ShipmentsService.getById(id),
		enabled: !!id,
	});
};

export const useShipmentsQuery = (params?: Partial<ShipmentQueryParams>) => {
	return useQuery({
		queryKey: SHIPMENTS_QUERY_KEY.list(params),
		queryFn: () => ShipmentsService.getShipments(params),
	});
};

export const useCreateShipmentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateFreightRequestInput) =>
			ShipmentsService.create(data),
		onSuccess: () => {
			toast.success('Shipment created successfully');
			queryClient.invalidateQueries({ queryKey: SHIPMENTS_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateShipmentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateFreightRequestInput>;
		}) => ShipmentsService.update(id, data),
		onSuccess: (_, variables) => {
			toast.success('Shipment updated successfully');
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(variables.id),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.detail(variables.id),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.list(),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', variables.id),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteShipmentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ShipmentsService.remove(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SHIPMENTS_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportShipments = () => {
	return useMutation({
		mutationFn: (params?: Partial<ShipmentQueryParams>) =>
			ShipmentsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`shipments-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Shipments exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
