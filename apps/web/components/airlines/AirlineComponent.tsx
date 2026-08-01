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
import {
	useAirlinesQuery,
	useDeleteAirlineMutation,
	useExportAirlines,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { AirlinesFilters } from './airlines-filters';
import { AirlinesMetrics } from './airlines-metrics';
import { AirlinesTable } from './airlines-table';
import { UploadAirlinesDialog } from './UploadAirlinesDialog';

export function AirlineComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const [showUpload, setShowUpload] = useState(false);

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useAirlinesQuery({
		page,
		limit: pageSize,
		search: querySearch,
	});

	const deleteMutation = useDeleteAirlineMutation();
	const exportMutation = useExportAirlines();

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
			<PageHeader breadcrumbs={['Master Data', 'Airlines']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Airlines'
					description='Carriers used for air freight - IATA code, name and country.'
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.AIRLINES_IMPORT.value]}>
								<Button variant='outline' onClick={() => setShowUpload(true)}>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.AIRLINES_EXPORT.value]}>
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
							<RoleWrapper permissions={[PERMISSIONS.AIRLINES_CREATE.value]}>
								<Button
									onClick={() => router.push('/master-data/airlines/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add Airline
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<AirlinesMetrics />

				<div className='space-y-3'>
					<div className='flex items-center'>
						<AirlinesFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<AirlinesTable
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

			<UploadAirlinesDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete airline'
				description='Are you sure you want to delete this airline? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
