import type { ItemTypeEnum } from '@repo/enums';
import type { CreateItemInput, ItemsQueryParams } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { ItemsService } from '@/services/items.service';

export const ITEMS_QUERY_KEY = {
	all: ['items'] as const,
	stats: (type?: ItemTypeEnum) =>
		[...ITEMS_QUERY_KEY.all, 'stats', type] as const,
	list: (params?: Partial<ItemsQueryParams>) =>
		[...ITEMS_QUERY_KEY.all, 'list', params] as const,
	detail: (id: string) => [...ITEMS_QUERY_KEY.all, 'detail', id] as const,
};

export const useItemStatsQuery = (type?: ItemTypeEnum) => {
	return useQuery({
		queryKey: ITEMS_QUERY_KEY.stats(type),
		queryFn: () => ItemsService.getStats(type),
	});
};

export const useAllItemsQuery = ({
	type,
	unapproved = false,
}: {
	type?: ItemTypeEnum;
	unapproved?: boolean;
}) => {
	return useQuery({
		queryKey: [...ITEMS_QUERY_KEY.all, type, unapproved],
		queryFn: () => ItemsService.getAllItems({ type, unapproved }),
	});
};

export const useItemsQuery = (params?: Partial<ItemsQueryParams>) => {
	return useQuery({
		queryKey: ITEMS_QUERY_KEY.list(params),
		queryFn: () => ItemsService.getItems(params),
	});
};

export const useItemQuery = (id: string) => {
	return useQuery({
		queryKey: ITEMS_QUERY_KEY.detail(id),
		queryFn: () => ItemsService.getItem(id),
		enabled: !!id,
	});
};

export const useCreateItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ data, type }: { data: CreateItemInput; type: string }) =>
			ItemsService.createItem(data, type),
		onSuccess: (result) => {
			toast.success(result.message);
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateItemInput>;
		}) => ItemsService.updateItem(id, data),
		onSuccess: (result) => {
			toast.success(result.message);
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useApproveItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ItemsService.approveItem(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRejectItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, reason }: { id: string; reason: string }) =>
			ItemsService.rejectItem(id, reason),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleItemActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ItemsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: ITEMS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ItemsService.removeItem(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportItems = () => {
	return useMutation({
		mutationFn: (params?: Partial<ItemsQueryParams>) =>
			ItemsService.exportExcel(params),
		onSuccess: (blob, variables) => {
			const prefix =
				variables?.type === 'SERVICE'
					? 'services'
					: variables?.type === 'ITEM'
						? 'items'
						: 'items-services';
			downloadBlob(
				blob,
				`${prefix}-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Export completed successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportItems = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ data, type }: { data: FormData; type: string }) =>
			ItemsService.uploadItems(data, type),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
