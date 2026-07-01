import type {
	CreatePayTermInput,
	PayTermsQueryParams,
	UpdatePayTermInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { PayTermsService } from '@/services/pay-terms.service';

export const PAY_TERMS_QUERY_KEY = {
	all: ['pay-terms'] as const,
	stats: ['pay-terms', 'stats'] as const,
	detail: (id: string) => [...PAY_TERMS_QUERY_KEY.all, id] as const,
	list: (params?: Partial<PayTermsQueryParams>) =>
		[...PAY_TERMS_QUERY_KEY.all, params] as const,
};

export const usePayTermQuery = (id: string) => {
	return useQuery({
		queryKey: PAY_TERMS_QUERY_KEY.detail(id),
		queryFn: () => PayTermsService.getPayTermById(id),
		enabled: !!id,
	});
};

export const usePayTermStatsQuery = () => {
	return useQuery({
		queryKey: PAY_TERMS_QUERY_KEY.stats,
		queryFn: () => PayTermsService.getStats(),
	});
};

export const useAllPayTermsQuery = () => {
	return useQuery({
		queryKey: PAY_TERMS_QUERY_KEY.all,
		queryFn: () => PayTermsService.getAllPayTerms(),
	});
};

export const usePayTermsQuery = (params?: Partial<PayTermsQueryParams>) => {
	return useQuery({
		queryKey: PAY_TERMS_QUERY_KEY.list(params),
		queryFn: () => PayTermsService.getPayTerms(params),
	});
};

export const useCreatePayTermMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreatePayTermInput) =>
			PayTermsService.createPayTerm(data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: PAY_TERMS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdatePayTermMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdatePayTermInput }) =>
			PayTermsService.updatePayTerm(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: PAY_TERMS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useTogglePayTermActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => PayTermsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: PAY_TERMS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeletePayTermMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => PayTermsService.deletePayTerm(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: PAY_TERMS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportPayTerms = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: FormData) => PayTermsService.uploadPayTerms(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: PAY_TERMS_QUERY_KEY.all,
			});
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportPayTerms = () => {
	return useMutation({
		mutationFn: (params?: Partial<PayTermsQueryParams>) =>
			PayTermsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`pay-terms-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Payment terms exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
