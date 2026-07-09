import type {
	CreatePortAndAirportInput,
	PortsAndAirportsQueryParams,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { PortsAndAirportsService } from '@/services/ports-and-airports.service';

export const PORTS_AIRPORTS_QUERY_KEY = {
	all: ['ports-and-airports'] as const,
	allPortsAndAirports: ['ports-and-airports', 'all'] as const,
	stats: ['ports-and-airports', 'stats'] as const,
	detail: (id: string) => [...PORTS_AIRPORTS_QUERY_KEY.all, id] as const,
	list: (params?: PortsAndAirportsQueryParams) =>
		[...PORTS_AIRPORTS_QUERY_KEY.all, params] as const,
};

export const usePortAndAirportQuery = (id: string) => {
	return useQuery({
		queryKey: PORTS_AIRPORTS_QUERY_KEY.detail(id),
		queryFn: () => PortsAndAirportsService.getById(id),
		enabled: !!id,
	});
};

export const usePortsAndAirportsStatsQuery = () => {
	return useQuery({
		queryKey: PORTS_AIRPORTS_QUERY_KEY.stats,
		queryFn: () => PortsAndAirportsService.getStats(),
	});
};

export const useAllPortsAndAirportsQuery = () => {
	return useQuery({
		queryKey: PORTS_AIRPORTS_QUERY_KEY.allPortsAndAirports,
		queryFn: () => PortsAndAirportsService.getAll(),
	});
};

export const usePortsAndAirportsQuery = (
	params?: PortsAndAirportsQueryParams
) => {
	return useQuery({
		queryKey: PORTS_AIRPORTS_QUERY_KEY.list(params),
		queryFn: () => PortsAndAirportsService.getPaginated(params),
	});
};

export const useCreatePortAndAirportMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreatePortAndAirportInput) =>
			PortsAndAirportsService.create(data),
		onSuccess: () => {
			toast.success('Port/Airport created successfully');
			queryClient.invalidateQueries({
				queryKey: PORTS_AIRPORTS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdatePortAndAirportMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreatePortAndAirportInput>;
		}) => PortsAndAirportsService.update(id, data),
		onSuccess: () => {
			toast.success('Port/Airport updated successfully');
			queryClient.invalidateQueries({
				queryKey: PORTS_AIRPORTS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportPortsAndAirports = () => {
	return useMutation({
		mutationFn: (params?: Partial<PortsAndAirportsQueryParams>) =>
			PortsAndAirportsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`ports-and-airports-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Ports & airports exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeletePortAndAirportMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => PortsAndAirportsService.remove(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: PORTS_AIRPORTS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportPortsAndAirports = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => PortsAndAirportsService.upload(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: PORTS_AIRPORTS_QUERY_KEY.all,
			});
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};
