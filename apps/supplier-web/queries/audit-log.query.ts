import type { AuditLogCategory, AuditLogQueryResult } from '@repo/types';
import { useInfiniteQuery } from '@tanstack/react-query';
import { AuditLogService } from '@/services/audit-log.service';

export const AUDIT_LOG_QUERY_KEY = {
	all: ['audit-log'] as const,
	list: (category: AuditLogCategory, id: string) =>
		[...AUDIT_LOG_QUERY_KEY.all, category, id] as const,
};

export const useAuditLog = (
	category: AuditLogCategory,
	id: string,
	enabled: boolean
): AuditLogQueryResult => {
	const query = useInfiniteQuery({
		queryKey: AUDIT_LOG_QUERY_KEY.list(category, id),
		queryFn: ({ pageParam }) =>
			AuditLogService.getAuditLog(category, id, { cursor: pageParam }),
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
		enabled,
		staleTime: 30 * 1000,
	});

	return {
		entries: query.data?.pages.flatMap((page) => page.items) ?? [],
		isLoading: query.isLoading,
		hasMore: Boolean(query.hasNextPage),
		isFetchingMore: query.isFetchingNextPage,
		loadMore: () => query.fetchNextPage(),
	};
};
