import type { CreatePermitInput, UpdatePermitInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { PermitsService } from '@/services/permits.service';

export const PERMITS_QUERY_KEY = {
	all: ['permits'] as const,
	list: (params?: Record<string, unknown>) =>
		[...PERMITS_QUERY_KEY.all, params] as const,
	detail: (id: string) => [...PERMITS_QUERY_KEY.all, id] as const,
	stats: () => [...PERMITS_QUERY_KEY.all, 'stats'] as const,
};

export const usePermitStatsQuery = () => {
	return useQuery({
		queryKey: PERMITS_QUERY_KEY.stats(),
		queryFn: () => PermitsService.getStats(),
	});
};

export const usePermitsQuery = (params?: Record<string, unknown>) => {
	return useQuery({
		queryKey: PERMITS_QUERY_KEY.list(params),
		queryFn: () => PermitsService.getPermits(params),
	});
};

export const usePermitByIdQuery = (id: string) => {
	return useQuery({
		queryKey: PERMITS_QUERY_KEY.detail(id),
		queryFn: () => PermitsService.getPermitById(id),
		enabled: !!id,
	});
};

export const useCreatePermitMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreatePermitInput) => PermitsService.createPermit(data),
		onSuccess: () => {
			toast.success('Permit created successfully');
			queryClient.invalidateQueries({ queryKey: PERMITS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdatePermitMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdatePermitInput }) =>
			PermitsService.updatePermit(id, data),
		onSuccess: () => {
			toast.success('Permit updated successfully');
			queryClient.invalidateQueries({ queryKey: PERMITS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeletePermitMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => PermitsService.deletePermit(id),
		onSuccess: () => {
			toast.success('Permit deleted successfully');
			queryClient.invalidateQueries({ queryKey: PERMITS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportPermits = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => PermitsService.uploadPermits(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: PERMITS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportPermits = () => {
	return useMutation({
		mutationFn: (params?: { ids?: string[] }) =>
			PermitsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`permits-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Permits exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
