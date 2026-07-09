'use client';

import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useCancelRequisitionMutation,
	useDuplicateRequisitionMutation,
	useExportRequisitions,
	useRequisitionsQuery,
} from '@/queries';
import { RequestsFilters } from './requests-filters';
import { RequestsTable } from './requests-table';

export function RequestsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [withdrawId, setWithdrawId] = useState<string | null>(null);
	const [duplicateId, setDuplicateId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

	const [debouncedSearch] = useDebounce(search, 400);

	const { data, isLoading } = useRequisitionsQuery({
		page,
		limit: pageSize,
		status: statusFilter !== 'ALL' ? statusFilter : undefined,
		search: debouncedSearch.trim() || undefined,
	});

	const cancelMutation = useCancelRequisitionMutation();
	const duplicateMutation = useDuplicateRequisitionMutation();
	const exportMutation = useExportRequisitions();

	const items = data?.data ?? [];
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
					description='Procurement requests from raise through to purchase order — one request, every stage.'
					actions={
						<div className='flex items-center gap-2'>
							<LoadingButton
								variant='outline'
								isLoading={exportMutation.isPending}
								disabled={exportMutation.isPending}
								onClick={() =>
									exportMutation.mutate({
										status: statusFilter !== 'ALL' ? statusFilter : undefined,
										search: debouncedSearch.trim() || undefined,
										ids: selectedIds.length ? selectedIds : undefined,
									})
								}
							>
								{!exportMutation.isPending && (
									<Download className='size-4 mr-1.5' />
								)}
								{selectedIds.length
									? `Export CSV (${selectedIds.length})`
									: 'Export CSV'}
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
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							statusFilter={statusFilter}
							onStatusFilterChange={(v) => {
								setStatusFilter(v);
								setPage(1);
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
