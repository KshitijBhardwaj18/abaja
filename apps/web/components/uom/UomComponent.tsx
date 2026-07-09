'use client';

import { PERMISSIONS } from '@repo/constants';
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
import { useDeleteUomMutation, useExportUoms, useUomsQuery } from '@/queries';
import RoleWrapper from '../RoleWrapper';
import UploadUomsDialog from './UploadUomsDialog';
import { UomFilters } from './uom-filters';
import { UomMetrics } from './uom-metrics';
import { UomTable } from './uom-table';

export function UomComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [classFilter, setClassFilter] = useState('ALL');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const [showImportDialog, setShowImportDialog] = useState(false);

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;
	const queryClass = classFilter !== 'ALL' ? classFilter : undefined;

	const { data, isLoading } = useUomsQuery({
		page,
		limit: pageSize,
		search: querySearch,
		uomClass: queryClass,
	});

	const deleteMutation = useDeleteUomMutation();
	const exportMutation = useExportUoms();

	const items = data?.data ?? [];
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

	const handleExport = () => {
		exportMutation.mutate({ ids: selectedIds });
	};

	const handleConfirmDelete = () => {
		if (deleteId) {
			deleteMutation.mutate(deleteId, {
				onSettled: () => setDeleteId(null),
			});
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Units of Measure']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Units of Measure'
					description='The canonical UOM master. Dirty legacy variants fold onto these codes.'
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.UOM_IMPORT.value]}>
								<Button
									variant='outline'
									onClick={() => setShowImportDialog(true)}
								>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.UOM_EXPORT.value]}>
								<LoadingButton
									variant='outline'
									isLoading={exportMutation.isPending}
									disabled={!hasSelection || exportMutation.isPending}
									onClick={handleExport}
								>
									{!exportMutation.isPending && (
										<Download className='size-4 mr-1.5' />
									)}
									{hasSelection ? `Export (${selectedIds.length})` : 'Export'}
								</LoadingButton>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.UOM_CREATE.value]}>
								<Button
									onClick={() => router.push('/master-data/uom/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add Unit
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<UomMetrics />

				<div className='space-y-3'>
					<div className='flex items-center'>
						<UomFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							classFilter={classFilter}
							onClassFilterChange={(v) => {
								setClassFilter(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<UomTable
						data={items}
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

			{showImportDialog && (
				<UploadUomsDialog
					open={showImportDialog}
					onClose={() => setShowImportDialog(false)}
				/>
			)}

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete unit of measure'
				description='Are you sure you want to delete this UOM? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
