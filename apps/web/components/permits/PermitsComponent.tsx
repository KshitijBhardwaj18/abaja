'use client';

import { PERMISSIONS } from '@repo/constants';
import type { PermitType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useDeletePermitMutation,
	useExportPermits,
	usePermitsQuery,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { PermitFilters } from './permit-filters';
import { PermitsMetricCards } from './permit-stats';
import { PermitTable } from './permit-table';
import { UploadPermitsDialog } from './UploadPermitsDialog';

export function PermitsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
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
		limit: pageSize,
		search: debouncedSearch || undefined,
		status: statusFilter === 'ALL' ? undefined : statusFilter,
	});

	const permits: PermitType[] = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
	const hasSelection = selectedIds.length > 0;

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
				<SectionHeader
					title='Permits'
					description='Import permits per importer and HS code - the available quantity deducts as POs draw on the HS code.'
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.PERMITS_IMPORT.value]}>
								<Button variant='outline' onClick={() => setShowUpload(true)}>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.PERMITS_EXPORT.value]}>
								<LoadingButton
									variant='outline'
									isLoading={exportMutation.isPending}
									disabled={!hasSelection || exportMutation.isPending}
									onClick={() => exportMutation.mutate({ ids: selectedIds })}
								>
									{!exportMutation.isPending && (
										<Download className='size-4 mr-1.5' />
									)}
									{hasSelection ? `Export (${selectedIds.length})` : 'Export'}
								</LoadingButton>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.PERMITS_CREATE.value]}>
								<Button
									onClick={() => router.push('/master-data/permits/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add Permit
								</Button>
							</RoleWrapper>
						</>
					}
				/>
				<PermitsMetricCards />
				<div className='space-y-3'>
					<div className='flex items-center'>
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
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>
					<PermitTable
						data={permits}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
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
