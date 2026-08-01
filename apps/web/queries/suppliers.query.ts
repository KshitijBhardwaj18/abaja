import type { SupplierInput, SuppliersQueryParams } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { SuppliersService } from '@/services/suppliers.service';

export const SUPPLIERS_QUERY_KEY = {
	all: ['suppliers'] as const,
	stats: ['suppliers', 'stats'] as const,
	list: (params?: Partial<SuppliersQueryParams>) =>
		[...SUPPLIERS_QUERY_KEY.all, params] as const,
};

export const useSupplierStatsQuery = () => {
	return useQuery({
		queryKey: SUPPLIERS_QUERY_KEY.stats,
		queryFn: () => SuppliersService.getStats(),
	});
};

export const useAllSuppliersQuery = () => {
	return useQuery({
		queryKey: [...SUPPLIERS_QUERY_KEY.all, 'lookup'] as const,
		queryFn: () => SuppliersService.getAllSuppliers(),
	});
};

export const useSuppliersQuery = (
	params?: Partial<SuppliersQueryParams>,
	enabled = true
) => {
	return useQuery({
		queryKey: SUPPLIERS_QUERY_KEY.list(params),
		queryFn: () => SuppliersService.getSuppliers(params),
		staleTime: 60 * 1000,
		refetchOnMount: true,
		enabled,
	});
};

export const useCreateSupplierMutation = ({ silent = false } = {}) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: SupplierInput) => SuppliersService.createSupplier(data),
		onSuccess: () => {
			if (!silent) toast.success('Supplier onboarded successfully');
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleSupplierStatusMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => SuppliersService.toggleStatus(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useInviteSupplierMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => SuppliersService.inviteSupplier(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportSuppliers = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => SuppliersService.uploadSuppliers(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
			toast.success(data.message);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportSuppliers = () => {
	return useMutation({
		mutationFn: (params?: Partial<SuppliersQueryParams>) =>
			SuppliersService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`suppliers-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Suppliers exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
