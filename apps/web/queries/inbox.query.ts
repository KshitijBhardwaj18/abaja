import type { ReplyPayload, UpdateInboxPayload } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { type InboxQueryParams, InboxService } from '@/services/inbox.service';

export const INBOX_QUERY_KEY = {
	all: ['inbox'] as const,
	list: (params: InboxQueryParams) =>
		[...INBOX_QUERY_KEY.all, 'list', params] as const,
	sent: (params: InboxQueryParams) =>
		[...INBOX_QUERY_KEY.all, 'sent', params] as const,
	handlers: () => [...INBOX_QUERY_KEY.all, 'handlers'] as const,
	detail: (id: string, params?: InboxQueryParams) =>
		[...INBOX_QUERY_KEY.all, 'detail', id, params ?? {}] as const,
	sentDetail: (id: string, params?: InboxQueryParams) =>
		[...INBOX_QUERY_KEY.all, 'sent-detail', id, params ?? {}] as const,
};

export const useInboxHandlersQuery = () => {
	return useQuery({
		queryKey: INBOX_QUERY_KEY.handlers(),
		queryFn: () => InboxService.getHandlers(),
		staleTime: 5 * 60 * 1000,
	});
};

export const useInboxRfqOptionsQuery = (search: string, enabled = true) => {
	return useQuery({
		queryKey: [...INBOX_QUERY_KEY.all, 'rfq-options', search] as const,
		queryFn: () => InboxService.getRfqOptions(search || undefined),
		enabled,
	});
};

export const useInboxRfqSupplierOptionsQuery = (
	rfqId: string,
	enabled = true
) => {
	return useQuery({
		queryKey: [...INBOX_QUERY_KEY.all, 'rfq-supplier-options', rfqId] as const,
		queryFn: () => InboxService.getRfqSupplierOptions(rfqId),
		enabled: !!rfqId && enabled,
	});
};

export const useInboxListQuery = (params: InboxQueryParams, enabled = true) => {
	return useQuery({
		queryKey: INBOX_QUERY_KEY.list(params),
		queryFn: () => InboxService.getInbox(params),
		enabled,
	});
};

export const useSentListQuery = (params: InboxQueryParams, enabled = true) => {
	return useQuery({
		queryKey: INBOX_QUERY_KEY.sent(params),
		queryFn: () => InboxService.getSent(params),
		enabled,
	});
};

export const useInboxDetailQuery = (
	id: string,
	params?: InboxQueryParams,
	enabled = true
) => {
	return useQuery({
		queryKey: INBOX_QUERY_KEY.detail(id, params),
		queryFn: () => InboxService.getDetail(id, params),
		enabled: !!id && enabled,
	});
};

export const useSentDetailQuery = (
	id: string,
	params?: InboxQueryParams,
	enabled = true
) => {
	return useQuery({
		queryKey: INBOX_QUERY_KEY.sentDetail(id, params),
		queryFn: () => InboxService.getSentDetail(id, params),
		enabled: !!id && enabled,
	});
};

export const useUpdateInboxMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: UpdateInboxPayload) => InboxService.update(id, data),
		onSuccess: () => {
			toast.success('Email updated');
			queryClient.invalidateQueries({
				queryKey: [...INBOX_QUERY_KEY.all, 'detail', id],
			});
			queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSetReadMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (isRead: boolean) => InboxService.update(id, { isRead }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: [...INBOX_QUERY_KEY.all, 'detail', id],
			});
			queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY.all });
		},
	});
};

export const useDiscardDraftMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => InboxService.discardDraft(id),
		onSuccess: () => {
			toast.success('Draft discarded');
			queryClient.invalidateQueries({
				queryKey: [...INBOX_QUERY_KEY.all, 'detail', id],
			});
			queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useReplyMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ReplyPayload) => InboxService.reply(id, data),
		onSuccess: () => {
			toast.success('Reply sent');
			queryClient.invalidateQueries({
				queryKey: [...INBOX_QUERY_KEY.all, 'detail', id],
			});
			queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
