import type { CreateCartonInput, UpdateCartonInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { CartonsService } from '@/services/cartons.service';

export const CARTONS_QUERY_KEY = {
	all: ['cartons'] as const,
	list: (params?: Record<string, unknown>) =>
		[...CARTONS_QUERY_KEY.all, params] as const,
	detail: (id: string) => [...CARTONS_QUERY_KEY.all, id] as const,
	stats: () => [...CARTONS_QUERY_KEY.all, 'stats'] as const,
};

export const useCartonStatsQuery = () => {
	return useQuery({
		queryKey: CARTONS_QUERY_KEY.stats(),
		queryFn: () => CartonsService.getStats(),
	});
};

export const useCartonsQuery = (params?: Record<string, unknown>) => {
	return useQuery({
		queryKey: CARTONS_QUERY_KEY.list(params),
		queryFn: () => CartonsService.getCartons(params),
	});
};

export const useAllCartonsQuery = () => {
	return useQuery({
		queryKey: [...CARTONS_QUERY_KEY.all, 'all'],
		queryFn: () => CartonsService.getAllCartons(),
	});
};

export const useCartonByIdQuery = (id: string) => {
	return useQuery({
		queryKey: CARTONS_QUERY_KEY.detail(id),
		queryFn: () => CartonsService.getCartonById(id),
		enabled: !!id,
	});
};

export const useCreateCartonMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateCartonInput) => CartonsService.createCarton(data),
		onSuccess: () => {
			toast.success('Carton created successfully');
			queryClient.invalidateQueries({ queryKey: CARTONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateCartonMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateCartonInput }) =>
			CartonsService.updateCarton(id, data),
		onSuccess: () => {
			toast.success('Carton updated successfully');
			queryClient.invalidateQueries({ queryKey: CARTONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteCartonMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => CartonsService.deleteCarton(id),
		onSuccess: () => {
			toast.success('Carton deleted successfully');
			queryClient.invalidateQueries({ queryKey: CARTONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleCartonActiveMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => CartonsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: CARTONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportCartons = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => CartonsService.uploadCartons(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: CARTONS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportCartons = () => {
	return useMutation({
		mutationFn: (params?: { ids?: string[] }) =>
			CartonsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`cartons-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Cartons exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
