import type { CreateBoxLabelInput, UpdateBoxLabelInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { BoxLabelsService } from '@/services/box-labels.service';

export const BOX_LABELS_QUERY_KEY = {
	all: ['box-labels'] as const,
	list: (params?: Record<string, unknown>) =>
		[...BOX_LABELS_QUERY_KEY.all, params] as const,
	detail: (id: string) => [...BOX_LABELS_QUERY_KEY.all, id] as const,
	stats: () => [...BOX_LABELS_QUERY_KEY.all, 'stats'] as const,
};

export const useBoxLabelStatsQuery = () => {
	return useQuery({
		queryKey: BOX_LABELS_QUERY_KEY.stats(),
		queryFn: () => BoxLabelsService.getStats(),
	});
};

export const useBoxLabelsQuery = (params?: Record<string, unknown>) => {
	return useQuery({
		queryKey: BOX_LABELS_QUERY_KEY.list(params),
		queryFn: () => BoxLabelsService.getBoxLabels(params),
	});
};

export const useAllBoxLabelsQuery = () => {
	return useQuery({
		queryKey: [...BOX_LABELS_QUERY_KEY.all, 'all'],
		queryFn: () => BoxLabelsService.getAllBoxLabels(),
	});
};

export const useBoxLabelByIdQuery = (id: string) => {
	return useQuery({
		queryKey: BOX_LABELS_QUERY_KEY.detail(id),
		queryFn: () => BoxLabelsService.getBoxLabelById(id),
		enabled: !!id,
	});
};

export const useCreateBoxLabelMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateBoxLabelInput) =>
			BoxLabelsService.createBoxLabel(data),
		onSuccess: () => {
			toast.success('Box/Label created successfully');
			queryClient.invalidateQueries({ queryKey: BOX_LABELS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateBoxLabelMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateBoxLabelInput }) =>
			BoxLabelsService.updateBoxLabel(id, data),
		onSuccess: () => {
			toast.success('Box/Label updated successfully');
			queryClient.invalidateQueries({ queryKey: BOX_LABELS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteBoxLabelMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => BoxLabelsService.deleteBoxLabel(id),
		onSuccess: () => {
			toast.success('Box/Label deleted successfully');
			queryClient.invalidateQueries({ queryKey: BOX_LABELS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleBoxLabelActiveMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => BoxLabelsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BOX_LABELS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportBoxLabels = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => BoxLabelsService.uploadBoxLabels(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: BOX_LABELS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportBoxLabels = () => {
	return useMutation({
		mutationFn: (params?: { ids?: string[] }) =>
			BoxLabelsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`box-labels-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Box/Labels exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
