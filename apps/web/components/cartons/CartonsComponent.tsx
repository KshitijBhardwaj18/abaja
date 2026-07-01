'use client';

import type { CartonType } from '@repo/types';
import type { RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useCartonsQuery,
	useDeleteCartonMutation,
	useExportCartons,
} from '@/queries';
import { CartonFilters } from './carton-filters';
import { CartonHeader } from './carton-header';
import { CartonMetricCards } from './carton-stats';
import { CartonTable } from './carton-table';
import { UploadCartonsDialog } from './UploadCartonsDialog';

const PAGE_SIZE = 10;

export function CartonsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 300);

	const deleteMutation = useDeleteCartonMutation();
	const exportMutation = useExportCartons();

	const { data, isLoading } = useCartonsQuery({
		page,
		limit: PAGE_SIZE,
		search: debouncedSearch || undefined,
		status: statusFilter === 'ALL' ? undefined : statusFilter,
	});

	const cartons: CartonType[] = data?.data ?? [];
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
			<PageHeader breadcrumbs={['Master Data', 'Cartons']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<CartonHeader
					onImport={() => setShowUpload(true)}
					onExport={() => exportMutation.mutate({ ids: selectedIds })}
					onAdd={() => router.push('/master-data/cartons/new')}
					isExporting={exportMutation.isPending}
					selectedCount={selectedIds.length}
				/>
				<CartonMetricCards />
				<div className='space-y-3'>
					<CartonFilters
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
					<CartonTable
						data={cartons}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={PAGE_SIZE}
						onPageChange={setPage}
						onRowClick={(carton) =>
							router.push(`/master-data/cartons/${carton.id}`)
						}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadCartonsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete carton'
				description='Are you sure you want to delete this carton? This action cannot be undone.'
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
