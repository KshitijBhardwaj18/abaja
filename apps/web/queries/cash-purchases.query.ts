import type {
	CashPurchaseQueryParams,
	CreateCashPurchaseInput,
	UpdateCashPurchaseInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { CashPurchasesService } from '@/services/cash-purchases.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';

export const CASH_PURCHASES_QUERY_KEY = {
	all: ['cash-purchases'] as const,
	detail: (id: string) => [...CASH_PURCHASES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<CashPurchaseQueryParams>) =>
		[...CASH_PURCHASES_QUERY_KEY.all, params] as const,
};

export const useCashPurchaseQuery = (id: string) => {
	return useQuery({
		queryKey: CASH_PURCHASES_QUERY_KEY.detail(id),
		queryFn: () => CashPurchasesService.getCashPurchaseById(id),
		enabled: !!id,
	});
};

export const useCashPurchasesQuery = (
	params?: Partial<CashPurchaseQueryParams>
) => {
	return useQuery({
		queryKey: CASH_PURCHASES_QUERY_KEY.list(params),
		queryFn: () => CashPurchasesService.getCashPurchases(params),
	});
};

export const useCreateCashPurchaseMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			data,
			receipt,
		}: {
			data: CreateCashPurchaseInput;
			receipt?: File | null;
		}) => CashPurchasesService.createCashPurchase(data, receipt),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CASH_PURCHASES_QUERY_KEY.all,
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateCashPurchaseMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
			receipt,
		}: {
			id: string;
			data: UpdateCashPurchaseInput & { removeReceipt?: boolean };
			receipt?: File | null;
		}) => CashPurchasesService.updateCashPurchase(id, data, receipt),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CASH_PURCHASES_QUERY_KEY.all,
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteCashPurchaseMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => CashPurchasesService.deleteCashPurchase(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CASH_PURCHASES_QUERY_KEY.all,
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportCashPurchases = () => {
	return useMutation({
		mutationFn: (params?: Partial<CashPurchaseQueryParams>) =>
			CashPurchasesService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`cash-purchases-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Cash purchases exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
