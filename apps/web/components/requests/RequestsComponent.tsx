'use client';

import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import { usePinnedRequests } from '@/hooks/usePinnedRequests';
import {
	useCancelRequisitionMutation,
	useDuplicateRequisitionMutation,
	useExportRequisitions,
	useRequisitionsQuery,
} from '@/queries';
import type { DateRange } from './date-range-filter';
import { RequestsFilters } from './requests-filters';
import { RequestsTable } from './requests-table';

export function RequestsComponent() {
	const router = useRouter();
	const searchParams = useSearchParams();

	// Every filter (not just page) is kept in the URL, not local state, so
	// returning via back-navigation from a request's detail view lands back
	// with the exact same filters/page applied, instead of resetting on
	// remount.
	const updateParams = (
		updates: Record<string, string | string[] | undefined>
	) => {
		const params = new URLSearchParams(searchParams.toString());
		for (const [key, value] of Object.entries(updates)) {
			const isEmpty =
				value === undefined ||
				value === '' ||
				(Array.isArray(value) && value.length === 0);
			if (isEmpty) {
				params.delete(key);
			} else {
				params.set(key, Array.isArray(value) ? value.join(',') : value);
			}
		}
		router.replace(`?${params.toString()}`, { scroll: false });
	};
	const getArrayParam = (key: string) => {
		const v = searchParams.get(key);
		return v ? v.split(',') : [];
	};

	const page = Number(searchParams.get('page') ?? '1') || 1;
	const setPage = (value: number) =>
		updateParams({ page: value <= 1 ? undefined : String(value) });
	const [pageSize, setPageSize] = useState(10);
	const statusFilter = getArrayParam('status');
	const organisationFilter = getArrayParam('org');
	const requesterFilter = getArrayParam('requester');
	const handlerFilter = getArrayParam('handler');
	const dateRange: DateRange = {
		from: searchParams.get('dateFrom') ?? '',
		to: searchParams.get('dateTo') ?? '',
	};
	const [withdrawId, setWithdrawId] = useState<string | null>(null);
	const [duplicateId, setDuplicateId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

	// Search alone stays as local state so typing feels instant - it's
	// debounced before being written to both the query and the URL.
	const [search, setSearch] = useState(() => searchParams.get('search') ?? '');
	const [debouncedSearch] = useDebounce(search, 400);
	// biome-ignore lint/correctness/useExhaustiveDependencies: only re-sync the URL when the debounced value itself changes, not on every searchParams/router/updateParams identity change
	useEffect(() => {
		const trimmed = debouncedSearch.trim();
		const current = searchParams.get('search') ?? '';
		// Skip when the debounced value already matches the URL (true on mount,
		// or when navigating back) - otherwise this would reset page back to 1
		// every time, even though nothing actually changed.
		if (trimmed === current) return;
		updateParams({ search: trimmed || undefined, page: undefined });
	}, [debouncedSearch]);

	const { data, isLoading } = useRequisitionsQuery({
		page,
		limit: pageSize,
		status: statusFilter.length > 0 ? statusFilter : undefined,
		organisationId:
			organisationFilter.length > 0 ? organisationFilter : undefined,
		requesterId: requesterFilter.length > 0 ? requesterFilter : undefined,
		handlerId: handlerFilter.length > 0 ? handlerFilter : undefined,
		dateFrom: dateRange.from || undefined,
		dateTo: dateRange.to || undefined,
		search: debouncedSearch.trim() || undefined,
	});

	const cancelMutation = useCancelRequisitionMutation();
	const duplicateMutation = useDuplicateRequisitionMutation();
	const exportMutation = useExportRequisitions();
	const { isPinned, togglePin } = usePinnedRequests();

	// Pinned rows float to the top of whichever page they're on - copy first
	// so this stable sort doesn't mutate the query cache's array in place.
	const items = [...(data?.data ?? [])].sort(
		(a, b) => Number(isPinned(b.id)) - Number(isPinned(a.id))
	);
	const totalCount = data?.totalCount ?? 0;

	const handleConfirmWithdraw = () => {
		if (withdrawId) {
			cancelMutation.mutate(withdrawId, {
				onSettled: () => setWithdrawId(null),
			});
		}
	};

	const handleConfirmDuplicate = () => {
		if (duplicateId) {
			duplicateMutation.mutate(duplicateId, {
				onSettled: () => setDuplicateId(null),
			});
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Requests']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Requests'
					description='Procurement requests from raise through to purchase order - one request, every stage.'
					actions={
						<div className='flex items-center gap-2'>
							<LoadingButton
								variant='outline'
								isLoading={exportMutation.isPending}
								disabled={exportMutation.isPending}
								onClick={() =>
									exportMutation.mutate({
										status: statusFilter.length > 0 ? statusFilter : undefined,
										search: debouncedSearch.trim() || undefined,
										ids: selectedIds.length ? selectedIds : undefined,
									})
								}
							>
								{!exportMutation.isPending && (
									<Download className='size-4 mr-1.5' />
								)}
								{selectedIds.length
									? `Export (${selectedIds.length})`
									: 'Export'}
							</LoadingButton>
							<Button
								onClick={() => router.push('/requests/new')}
								className='text-white'
							>
								<Plus className='size-4 mr-1.5' />
								New request
							</Button>
						</div>
					}
				/>

				<div className='space-y-3'>
					<div className='flex items-center'>
						<RequestsFilters
							search={search}
							onSearchChange={setSearch}
							statusFilter={statusFilter}
							onStatusFilterChange={(v) =>
								updateParams({ status: v, page: undefined })
							}
							organisationFilter={organisationFilter}
							onOrganisationFilterChange={(v) =>
								updateParams({ org: v, page: undefined })
							}
							requesterFilter={requesterFilter}
							onRequesterFilterChange={(v) =>
								updateParams({ requester: v, page: undefined })
							}
							handlerFilter={handlerFilter}
							onHandlerFilterChange={(v) =>
								updateParams({ handler: v, page: undefined })
							}
							dateRange={dateRange}
							onDateRangeChange={(v) =>
								updateParams({
									dateFrom: v.from || undefined,
									dateTo: v.to || undefined,
									page: undefined,
								})
							}
							onClear={() => {
								setSearch('');
								updateParams({
									search: undefined,
									status: undefined,
									org: undefined,
									requester: undefined,
									handler: undefined,
									dateFrom: undefined,
									dateTo: undefined,
									page: undefined,
								});
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<RequestsTable
						data={items}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
						onWithdraw={(id) => setWithdrawId(id)}
						onDuplicate={(id) => setDuplicateId(id)}
						isPinned={isPinned}
						onTogglePin={togglePin}
						rowSelection={rowSelection}
						onRowSelectionChange={setRowSelection}
					/>
				</div>
			</div>

			<ConfirmDialog
				open={!!duplicateId}
				onOpenChange={(open) => {
					if (!open) setDuplicateId(null);
				}}
				title='Duplicate request'
				description='Are you sure you want to duplicate this request? A new request will be created with the same details.'
				confirmLabel='Duplicate'
				isPending={duplicateMutation.isPending}
				onConfirm={handleConfirmDuplicate}
			/>

			<ConfirmDialog
				open={!!withdrawId}
				onOpenChange={(open) => {
					if (!open) setWithdrawId(null);
				}}
				title='Withdraw request'
				description='Are you sure you want to withdraw this request? This action cannot be undone.'
				confirmLabel='Withdraw'
				confirmVariant='destructive'
				isPending={cancelMutation.isPending}
				onConfirm={handleConfirmWithdraw}
			/>
		</>
	);
}
