import type { AirlineQueryParams, CreateAirlineInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { AirlinesService } from '@/services/airlines.service';

export const AIRLINES_QUERY_KEY = {
	all: ['airlines'] as const,
	stats: ['airlines', 'stats'] as const,
	detail: (id: string) => [...AIRLINES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<AirlineQueryParams>) =>
		[...AIRLINES_QUERY_KEY.all, params] as const,
};

export const useAirlineStatsQuery = () => {
	return useQuery({
		queryKey: AIRLINES_QUERY_KEY.stats,
		queryFn: () => AirlinesService.getStats(),
	});
};

export const useAirlineQuery = (id: string) => {
	return useQuery({
		queryKey: AIRLINES_QUERY_KEY.detail(id),
		queryFn: () => AirlinesService.getById(id),
		enabled: !!id,
	});
};

export const useAllAirlinesQuery = () => {
	return useQuery({
		queryKey: AIRLINES_QUERY_KEY.all,
		queryFn: () => AirlinesService.getAll(),
	});
};

export const useAirlinesQuery = (params?: Partial<AirlineQueryParams>) => {
	return useQuery({
		queryKey: AIRLINES_QUERY_KEY.list(params),
		queryFn: () => AirlinesService.getAirlines(params),
	});
};

export const useCreateAirlineMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateAirlineInput) => AirlinesService.create(data),
		onSuccess: () => {
			toast.success('Airline created successfully');
			queryClient.invalidateQueries({ queryKey: AIRLINES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateAirlineMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateAirlineInput>;
		}) => AirlinesService.update(id, data),
		onSuccess: () => {
			toast.success('Airline updated successfully');
			queryClient.invalidateQueries({ queryKey: AIRLINES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportAirlines = () => {
	return useMutation({
		mutationFn: (params?: Partial<AirlineQueryParams>) =>
			AirlinesService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`airlines-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Airlines exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleAirlineActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => AirlinesService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: AIRLINES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteAirlineMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => AirlinesService.remove(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: AIRLINES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportAirlines = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => AirlinesService.upload(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: AIRLINES_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};
