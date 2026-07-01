'use client';

import type { PermitType } from '@repo/types';
import type { RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useDeletePermitMutation,
	useExportPermits,
	usePermitsQuery,
} from '@/queries';
import { PermitFilters } from './permit-filters';
import { PermitHeader } from './permit-header';
import { PermitsMetricCards } from './permit-stats';
import { PermitTable } from './permit-table';
import { UploadPermitsDialog } from './UploadPermitsDialog';

const PAGE_SIZE = 10;

export function PermitsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 300);

	const deleteMutation = useDeletePermitMutation();
	const exportMutation = useExportPermits();

	const { data, isLoading } = usePermitsQuery({
		page,
		limit: PAGE_SIZE,
		search: debouncedSearch || undefined,
		status: statusFilter === 'ALL' ? undefined : statusFilter,
	});

	const permits: PermitType[] = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

	const handleRowSelectionChange = (
		updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState)
	) => {
		const next =
			typeof updater === 'function' ? updater(rowSelection) : updater;
		setRowSelection(next);
	};

	const resetPage = () => setPage(1);

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Permits']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<PermitHeader
					onImport={() => setShowUpload(true)}
					onExport={() => exportMutation.mutate({ ids: selectedIds })}
					onAdd={() => router.push('/master-data/permits/new')}
					isExporting={exportMutation.isPending}
					selectedCount={selectedIds.length}
				/>
				<PermitsMetricCards />
				<div className='space-y-3'>
					<PermitFilters
						search={search}
						onSearchChange={(v) => {
							setSearch(v);
							resetPage();
						}}
						statusFilter={statusFilter}
						onStatusFilterChange={(v) => {
							setStatusFilter(v);
							resetPage();
						}}
					/>
					<PermitTable
						data={permits}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={PAGE_SIZE}
						onPageChange={setPage}
						onRowClick={(permit) =>
							router.push(`/master-data/permits/${permit.id}`)
						}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadPermitsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete permit'
				description='Are you sure you want to delete this permit? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={() => {
					if (deleteId) {
						deleteMutation.mutate(deleteId, {
							onSettled: () => setDeleteId(null),
						});
					}
				}}
			/>
		</>
	);
}
