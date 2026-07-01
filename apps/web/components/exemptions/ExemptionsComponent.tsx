'use client';

import type { ExemptionType } from '@repo/types';
import type { RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useDeleteExemptionMutation,
	useExemptionsQuery,
	useExportExemptions,
} from '@/queries';
import { ExemptionFilters } from './exemption-filters';
import { ExemptionHeader } from './exemption-header';
import { ExemptionsMetricCards } from './exemption-stats';
import { ExemptionTable } from './exemption-table';
import { UploadExemptionsDialog } from './UploadExemptionsDialog';

const PAGE_SIZE = 10;

export function ExemptionsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 300);

	const deleteMutation = useDeleteExemptionMutation();
	const exportMutation = useExportExemptions();

	const { data, isLoading } = useExemptionsQuery({
		page,
		limit: PAGE_SIZE,
		search: debouncedSearch || undefined,
		status: statusFilter === 'ALL' ? undefined : statusFilter,
	});

	const exemptions: ExemptionType[] = data?.data ?? [];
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
			<PageHeader breadcrumbs={['Master Data', 'Exemptions']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<ExemptionHeader
					onImport={() => setShowUpload(true)}
					onExport={() => exportMutation.mutate({ ids: selectedIds })}
					onAdd={() => router.push('/master-data/exemptions/new')}
					isExporting={exportMutation.isPending}
					selectedCount={selectedIds.length}
				/>
				<ExemptionsMetricCards />
				<div className='space-y-3'>
					<ExemptionFilters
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
					<ExemptionTable
						data={exemptions}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={PAGE_SIZE}
						onPageChange={setPage}
						onRowClick={(exemption) =>
							router.push(`/master-data/exemptions/${exemption.id}`)
						}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadExemptionsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete exemption'
				description='Are you sure you want to delete this exemption? This action cannot be undone.'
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
