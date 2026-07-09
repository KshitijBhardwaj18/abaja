import type {
	ApproveRequisitionInput,
	CreateRequisitionPayload,
	ReassignHandlersInput,
	RequisitionsQueryParams,
	UpdateRequisitionPayload,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { RequisitionsService } from '@/services/requisitions.service';

export const REQUISITIONS_QUERY_KEY = {
	all: ['requisitions'] as const,
	list: (params?: RequisitionsQueryParams) =>
		[...REQUISITIONS_QUERY_KEY.all, params] as const,
	detail: (id: string) => [...REQUISITIONS_QUERY_KEY.all, id] as const,
	revisionThreads: (id: string) =>
		[...REQUISITIONS_QUERY_KEY.all, id, 'revision-threads'] as const,
};

export const useRequisitionsQuery = (params?: RequisitionsQueryParams) => {
	return useQuery({
		queryKey: REQUISITIONS_QUERY_KEY.list(params),
		queryFn: () => RequisitionsService.getRequisitions(params),
	});
};

export const useRequisitionByIdQuery = (id: string) => {
	return useQuery({
		queryKey: REQUISITIONS_QUERY_KEY.detail(id),
		queryFn: () => RequisitionsService.getRequisitionById(id),
		enabled: !!id,
		retry: false,
	});
};

export const useExportRequisitions = () => {
	return useMutation({
		mutationFn: (params?: Partial<RequisitionsQueryParams>) =>
			RequisitionsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`requests-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Requests exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRevisionThreadsQuery = (id: string) => {
	return useQuery({
		queryKey: REQUISITIONS_QUERY_KEY.revisionThreads(id),
		queryFn: () => RequisitionsService.getRevisionThreads(id),
		enabled: !!id,
	});
};

export const useCreateRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateRequisitionPayload) =>
			RequisitionsService.createRequisition(payload),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
	});
};

export const useUpdateRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: UpdateRequisitionPayload;
		}) => RequisitionsService.updateRequisition(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
	});
};

export const useDuplicateRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => RequisitionsService.duplicateRequisition(id),
		onSuccess: (data) => {
			toast.success(`Duplicated as ${data.requisitionNumber}`);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCancelRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => RequisitionsService.cancelRequisition(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useReSubmitRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => RequisitionsService.reSubmitRequisition(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useApproveRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: string } & ApproveRequisitionInput) =>
			RequisitionsService.approveRequisition(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useReassignHandlersMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, ...data }: { id: string } & ReassignHandlersInput) =>
			RequisitionsService.reassignHandlers(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRejectRequisitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, reason }: { id: string; reason: string }) =>
			RequisitionsService.rejectRequisition(id, reason),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRequestRevisionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, reason }: { id: string; reason: string }) =>
			RequisitionsService.requestRevision(id, reason),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useAddRevisionCommentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, comments }: { id: string; comments: string }) =>
			RequisitionsService.addRevisionComment(id, comments),
		onSuccess: (data, variables) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: REQUISITIONS_QUERY_KEY.revisionThreads(variables.id),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useApproveLineItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			lineId,
		}: {
			requisitionId: string;
			lineId: string;
		}) => RequisitionsService.approveLineItem(requisitionId, lineId),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useReturnLineItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			lineId,
			reason,
		}: {
			requisitionId: string;
			lineId: string;
			reason: string;
		}) => RequisitionsService.returnLineItem(requisitionId, lineId, reason),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCancelLineItemMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			lineId,
		}: {
			requisitionId: string;
			lineId: string;
		}) => RequisitionsService.cancelLineItem(requisitionId, lineId),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateEtaDateMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			lineId,
			etaDate,
		}: {
			requisitionId: string;
			lineId: string;
			etaDate?: string;
		}) => RequisitionsService.updateEtaDate(requisitionId, lineId, etaDate),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
