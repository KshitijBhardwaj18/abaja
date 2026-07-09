'use client';

import type { BoxLabelType } from '@repo/types';
import type { RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useBoxLabelsQuery,
	useDeleteBoxLabelMutation,
	useExportBoxLabels,
} from '@/queries';
import { BoxLabelFilters } from './box-label-filters';
import { BoxLabelHeader } from './box-label-header';
import { BoxLabelMetricCards } from './box-label-stats';
import { BoxLabelTable } from './box-label-table';
import { UploadBoxLabelsDialog } from './UploadBoxLabelsDialog';

export function BoxLabelsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 300);

	const deleteMutation = useDeleteBoxLabelMutation();
	const exportMutation = useExportBoxLabels();

	const { data, isLoading } = useBoxLabelsQuery({
		page,
		limit: pageSize,
		search: debouncedSearch || undefined,
	});

	const boxLabels: BoxLabelType[] = data?.data ?? [];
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
			<PageHeader breadcrumbs={['Master Data', 'Box / Labels']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<BoxLabelHeader
					onImport={() => setShowUpload(true)}
					onExport={() => exportMutation.mutate({ ids: selectedIds })}
					onAdd={() => router.push('/master-data/box-labels/new')}
					isExporting={exportMutation.isPending}
					selectedCount={selectedIds.length}
				/>
				<BoxLabelMetricCards />
				<div className='space-y-3'>
					<div className='flex items-center'>
						<BoxLabelFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								resetPage();
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>
					<BoxLabelTable
						data={boxLabels}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
						onRowClick={(boxLabel) =>
							router.push(`/master-data/box-labels/edit/${boxLabel.id}`)
						}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadBoxLabelsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete Box/Label'
				description='Are you sure you want to delete this box/label? This action cannot be undone.'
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
