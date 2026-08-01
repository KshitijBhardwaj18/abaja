import type {
	CreateDailyContractInput,
	DailyContractQueryParams,
	LogDailyContractItemInput,
	UpdateDailyContractInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { DailyContractsService } from '@/services/daily-contracts.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';

export const DAILY_CONTRACTS_QUERY_KEY = {
	all: ['daily-contracts'] as const,
	summary: (id: string) =>
		[...DAILY_CONTRACTS_QUERY_KEY.all, 'summary', id] as const,
	detail: (id: string) => [...DAILY_CONTRACTS_QUERY_KEY.all, id] as const,
	list: (params?: Partial<DailyContractQueryParams>) =>
		[...DAILY_CONTRACTS_QUERY_KEY.all, params] as const,
};

export const useDailyContractSummaryQuery = (id: string) => {
	return useQuery({
		queryKey: DAILY_CONTRACTS_QUERY_KEY.summary(id),
		queryFn: () => DailyContractsService.getSummary(id),
		enabled: !!id,
	});
};

export const useDailyContractQuery = (id: string) => {
	return useQuery({
		queryKey: DAILY_CONTRACTS_QUERY_KEY.detail(id),
		queryFn: () => DailyContractsService.getDailyContractById(id),
		enabled: !!id,
	});
};

export const useDailyContractsQuery = (
	params?: Partial<DailyContractQueryParams>
) => {
	return useQuery({
		queryKey: DAILY_CONTRACTS_QUERY_KEY.list(params),
		queryFn: () => DailyContractsService.getDailyContracts(params),
	});
};

export const useCreateDailyContractMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateDailyContractInput) =>
			DailyContractsService.createDailyContract(data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: DAILY_CONTRACTS_QUERY_KEY.all,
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

export const useUpdateDailyContractMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: UpdateDailyContractInput;
		}) => DailyContractsService.updateDailyContract(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: DAILY_CONTRACTS_QUERY_KEY.all,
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

export const useDeleteDailyContractMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => DailyContractsService.deleteDailyContract(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: DAILY_CONTRACTS_QUERY_KEY.all,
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

export const useLogDailyContractItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			dailyContractId,
			data,
		}: {
			dailyContractId: string;
			data: LogDailyContractItemInput;
		}) => DailyContractsService.logItem(dailyContractId, data),
		onSuccess: () => {
			toast.success('Item logged successfully');
			queryClient.invalidateQueries({
				queryKey: DAILY_CONTRACTS_QUERY_KEY.all,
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

export const useExportDailyContracts = () => {
	return useMutation({
		mutationFn: (params?: Partial<DailyContractQueryParams>) =>
			DailyContractsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`daily-contracts-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Daily contracts exported');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
