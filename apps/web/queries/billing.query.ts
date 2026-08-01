import type {
	CreateSupplierInvoiceInput,
	SupplierInvoiceQueryParams,
	UpdateSupplierInvoiceInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BillingService } from '@/services/billing.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';

export const BILLING_QUERY_KEY = {
	all: ['billing'] as const,
	detail: (id: string) => [...BILLING_QUERY_KEY.all, id] as const,
	list: (params?: Partial<SupplierInvoiceQueryParams>) =>
		[...BILLING_QUERY_KEY.all, params] as const,
};

export const useInvoiceQuery = (id: string) => {
	return useQuery({
		queryKey: BILLING_QUERY_KEY.detail(id),
		queryFn: () => BillingService.getInvoiceById(id),
		enabled: !!id,
	});
};

export const useInvoicesQuery = (
	params?: Partial<SupplierInvoiceQueryParams>
) => {
	return useQuery({
		queryKey: BILLING_QUERY_KEY.list(params),
		queryFn: () => BillingService.getInvoices(params),
	});
};

export const useCreateInvoiceMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSupplierInvoiceInput) =>
			BillingService.createInvoice(data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateInvoiceMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: UpdateSupplierInvoiceInput;
		}) => BillingService.updateInvoice(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCloseInvoiceHandlerMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => BillingService.closeInvoice(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCloseInvoiceAccountsMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => BillingService.closeInvoiceAccounts(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useReopenInvoiceMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => BillingService.reopenInvoice(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteInvoiceMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => BillingService.deleteInvoice(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: BILLING_QUERY_KEY.all });
			queryClient.invalidateQueries({ queryKey: AUDIT_LOG_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
