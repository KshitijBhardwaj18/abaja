import type { CreateExemptionInput, UpdateExemptionInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { ExemptionsService } from '@/services/exemptions.service';

export const EXEMPTIONS_QUERY_KEY = {
	all: ['exemptions'] as const,
	list: (params?: Record<string, unknown>) =>
		[...EXEMPTIONS_QUERY_KEY.all, params] as const,
	detail: (id: string) => [...EXEMPTIONS_QUERY_KEY.all, id] as const,
	stats: () => [...EXEMPTIONS_QUERY_KEY.all, 'stats'] as const,
};

export const useExemptionStatsQuery = () => {
	return useQuery({
		queryKey: EXEMPTIONS_QUERY_KEY.stats(),
		queryFn: () => ExemptionsService.getStats(),
	});
};

export const useExemptionsQuery = (params?: Record<string, unknown>) => {
	return useQuery({
		queryKey: EXEMPTIONS_QUERY_KEY.list(params),
		queryFn: () => ExemptionsService.getExemptions(params),
	});
};

export const useExemptionByIdQuery = (id: string) => {
	return useQuery({
		queryKey: EXEMPTIONS_QUERY_KEY.detail(id),
		queryFn: () => ExemptionsService.getExemptionById(id),
		enabled: !!id,
	});
};

export const useCreateExemptionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateExemptionInput) =>
			ExemptionsService.createExemption(data),
		onSuccess: () => {
			toast.success('Exemption created successfully');
			queryClient.invalidateQueries({ queryKey: EXEMPTIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateExemptionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateExemptionInput }) =>
			ExemptionsService.updateExemption(id, data),
		onSuccess: () => {
			toast.success('Exemption updated successfully');
			queryClient.invalidateQueries({ queryKey: EXEMPTIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteExemptionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ExemptionsService.deleteExemption(id),
		onSuccess: () => {
			toast.success('Exemption deleted successfully');
			queryClient.invalidateQueries({ queryKey: EXEMPTIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportExemptions = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => ExemptionsService.uploadExemptions(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: EXEMPTIONS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportExemptions = () => {
	return useMutation({
		mutationFn: (params?: { ids?: string[] }) =>
			ExemptionsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`exemptions-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Exemptions exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
