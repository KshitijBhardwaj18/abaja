'use client';

import { PERMISSIONS } from '@repo/constants';
import { PortAndAirportTypeEnum } from '@repo/enums';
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
	useDeletePortAndAirportMutation,
	useExportPortsAndAirports,
	usePortsAndAirportsQuery,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { PortsAndAirportsFilters } from './PortsAndAirportsFilters';
import { PortsAndAirportsMetrics } from './ports-and-airports-metrics';
import { PortsAndAirportsTable } from './ports-and-airports-table';
import UploadPortsAndAirportsDialog from './UploadPortsAndAirportsDialog';

export function PortsAndAirportsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [typeFilter, setTypeFilter] = useState('ALL');
	const [countryFilter, setCountryFilter] = useState<string[]>([]);
	const [showImportDialog, setShowImportDialog] = useState(false);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);

	const queryType =
		typeFilter !== 'ALL' ? (typeFilter as PortAndAirportTypeEnum) : undefined;
	const queryCountry =
		countryFilter.length > 0 ? countryFilter.join(',') : undefined;
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = usePortsAndAirportsQuery({
		page,
		limit: pageSize,
		type: queryType,
		search: querySearch,
		country: queryCountry,
	});

	const deleteMutation = useDeletePortAndAirportMutation();
	const exportMutation = useExportPortsAndAirports();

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

	const handleAdd = () => {
		router.push('/master-data/ports-and-airports/new');
	};

	const handleEdit = (id: string) => {
		router.push(`/master-data/ports-and-airports/edit/${id}`);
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
			<PageHeader breadcrumbs={['Master Data', 'Ports & Airports']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Ports & Airports'
					description='Freight location master - sea ports (UN/LOCODE) and airports (IATA) used as POL and POD on import shipments.'
					actions={
						<>
							<RoleWrapper
								permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_IMPORT.value]}
							>
								<Button
									variant='outline'
									onClick={() => setShowImportDialog(true)}
								>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper
								permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_EXPORT.value]}
							>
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
							<RoleWrapper
								permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_CREATE.value]}
							>
								<Button onClick={handleAdd} className='text-white'>
									<Plus className='size-4 mr-1.5' />
									Add port
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<PortsAndAirportsMetrics />

				<div className='space-y-3'>
					<div className='flex items-center'>
						<PortsAndAirportsFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							typeFilter={typeFilter}
							onTypeFilterChange={(v) => {
								setTypeFilter(v);
								setPage(1);
							}}
							countryFilter={countryFilter}
							onCountryFilterChange={(v) => {
								setCountryFilter(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<PortsAndAirportsTable
						data={items}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
						onEdit={handleEdit}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			{showImportDialog && (
				<UploadPortsAndAirportsDialog
					open={showImportDialog}
					onClose={() => setShowImportDialog(false)}
				/>
			)}

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete location'
				description='Are you sure you want to delete this port/airport? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
