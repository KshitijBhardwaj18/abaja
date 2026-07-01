import type { CreateUomInput, UomQueryParams } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { UomService } from '@/services/uom.service';

export const UOM_QUERY_KEY = {
	all: ['uom'] as const,
	stats: ['uom', 'stats'] as const,
	detail: (id: string) => [...UOM_QUERY_KEY.all, id] as const,
	list: (params?: Partial<UomQueryParams>) =>
		[...UOM_QUERY_KEY.all, params] as const,
};

export const useUomStatsQuery = () => {
	return useQuery({
		queryKey: UOM_QUERY_KEY.stats,
		queryFn: () => UomService.getStats(),
	});
};

export const useUomQuery = (id: string) => {
	return useQuery({
		queryKey: UOM_QUERY_KEY.detail(id),
		queryFn: () => UomService.getUomById(id),
		enabled: !!id,
	});
};

export const useAllUomsQuery = () => {
	return useQuery({
		queryKey: UOM_QUERY_KEY.all,
		queryFn: () => UomService.getAllUoms(),
	});
};

export const useUomsQuery = (params?: Partial<UomQueryParams>) => {
	return useQuery({
		queryKey: UOM_QUERY_KEY.list(params),
		queryFn: () => UomService.getUoms(params),
	});
};

export const useCreateUomMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateUomInput) => UomService.createUom(data),
		onSuccess: () => {
			toast.success('UOM created successfully');
			queryClient.invalidateQueries({ queryKey: UOM_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateUomMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: Partial<CreateUomInput> }) =>
			UomService.updateUom(id, data),
		onSuccess: () => {
			toast.success('UOM updated successfully');
			queryClient.invalidateQueries({ queryKey: UOM_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportUoms = () => {
	return useMutation({
		mutationFn: (params?: Partial<UomQueryParams>) =>
			UomService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`uoms-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('UOMs exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteUomMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => UomService.deleteUom(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: UOM_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportUoms = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => UomService.uploadUoms(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: UOM_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};
