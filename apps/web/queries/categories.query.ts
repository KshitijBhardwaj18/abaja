import type { CategoriesQueryParams, CreateCategoryInput } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { CategoriesService } from '@/services/categories.service';

export const CATEGORIES_QUERY_KEY = {
	all: ['categories'] as const,
	stats: ['categories', 'stats'] as const,
	detail: (id: string) => [...CATEGORIES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<CategoriesQueryParams>) =>
		[...CATEGORIES_QUERY_KEY.all, params] as const,
};

export const useCategoriesStatsQuery = () => {
	return useQuery({
		queryKey: CATEGORIES_QUERY_KEY.stats,
		queryFn: () => CategoriesService.getStats(),
	});
};

export const useCategoryQuery = (id: string) => {
	return useQuery({
		queryKey: CATEGORIES_QUERY_KEY.detail(id),
		queryFn: () => CategoriesService.getCategoryById(id),
		enabled: !!id,
	});
};

export const useAllCategoriesQuery = () => {
	return useQuery({
		queryKey: CATEGORIES_QUERY_KEY.all,
		queryFn: () => CategoriesService.getAllCategories(),
	});
};

export const useCategoriesQuery = (params?: Partial<CategoriesQueryParams>) => {
	return useQuery({
		queryKey: CATEGORIES_QUERY_KEY.list(params),
		queryFn: () => CategoriesService.getCategories(params),
	});
};

export const useCreateCategoryMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateCategoryInput) =>
			CategoriesService.createCategory(data),
		onSuccess: () => {
			toast.success('Category created successfully');
			queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateCategoryMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateCategoryInput>;
		}) => CategoriesService.updateCategory(id, data),
		onSuccess: () => {
			toast.success('Category updated successfully');
			queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportCategories = () => {
	return useMutation({
		mutationFn: (params?: Partial<CategoriesQueryParams>) =>
			CategoriesService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`categories-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Categories exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportCategories = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => CategoriesService.uploadCategories(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleCategoryActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => CategoriesService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CATEGORIES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteCategoryMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => CategoriesService.removeCategory(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
