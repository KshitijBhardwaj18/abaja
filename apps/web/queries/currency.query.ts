import type { CreateCurrencyInput, CurrencyQueryParams } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { CurrencyService } from '@/services/currency.service';

export const CURRENCY_QUERY_KEY = {
	all: ['currency'] as const,
	stats: ['currency', 'stats'] as const,
	detail: (id: string) => [...CURRENCY_QUERY_KEY.all, id] as const,
	list: (params?: Partial<CurrencyQueryParams>) =>
		[...CURRENCY_QUERY_KEY.all, params] as const,
};

export const useCurrencyStatsQuery = () => {
	return useQuery({
		queryKey: CURRENCY_QUERY_KEY.stats,
		queryFn: () => CurrencyService.getStats(),
	});
};

export const useCurrencyQuery = (id: string) => {
	return useQuery({
		queryKey: CURRENCY_QUERY_KEY.detail(id),
		queryFn: () => CurrencyService.getCurrencyById(id),
		enabled: !!id,
	});
};

export const useCurrenciesQuery = () => {
	return useQuery({
		queryKey: CURRENCY_QUERY_KEY.all,
		queryFn: () => CurrencyService.getAllCurrencies(),
	});
};

export const usePaginatedCurrenciesQuery = (
	params?: Partial<CurrencyQueryParams>
) => {
	return useQuery({
		queryKey: CURRENCY_QUERY_KEY.list(params),
		queryFn: () => CurrencyService.getCurrencies(params),
	});
};

export const useCreateCurrencyMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateCurrencyInput) =>
			CurrencyService.createCurrency(data),
		onSuccess: () => {
			toast.success('Currency created successfully');
			queryClient.invalidateQueries({ queryKey: CURRENCY_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateCurrencyMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateCurrencyInput>;
		}) => CurrencyService.updateCurrency(id, data),
		onSuccess: () => {
			toast.success('Currency updated successfully');
			queryClient.invalidateQueries({ queryKey: CURRENCY_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportCurrencies = () => {
	return useMutation({
		mutationFn: (params?: Partial<CurrencyQueryParams>) =>
			CurrencyService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`currencies-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Currencies exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteCurrencyMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => CurrencyService.deleteCurrency(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: CURRENCY_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportCurrencies = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => CurrencyService.uploadCurrencies(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: CURRENCY_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};
