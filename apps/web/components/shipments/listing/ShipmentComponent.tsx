'use client';

import { PERMISSIONS } from '@repo/constants';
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
	useDeleteShipmentMutation,
	useExportShipments,
	useShipmentsQuery,
} from '@/queries';
import RoleWrapper from '../../RoleWrapper';
import { ShipmentsFilters } from './shipments-filters';
import { ShipmentsTable } from './shipments-table';

export function ShipmentComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [modeOfTransport, setModeOfTransport] = useState<string[]>([]);
	const [status, setStatus] = useState<string[]>([]);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useShipmentsQuery({
		page,
		limit: pageSize,
		search: querySearch,
		modeOfTransport: modeOfTransport.length > 0 ? modeOfTransport : undefined,
		status: status.length > 0 ? status : undefined,
	});

	const deleteMutation = useDeleteShipmentMutation();
	const exportMutation = useExportShipments();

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
			<PageHeader breadcrumbs={['Procurement', 'Shipments']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Shipments'
					description='Freight RFQs from sourcing through to freight PO - one shipment, every stage.'
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.SHIPMENTS_EXPORT.value]}>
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
							<RoleWrapper permissions={[PERMISSIONS.SHIPMENTS_CREATE.value]}>
								<Button
									onClick={() => router.push('/shipments/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add Shipment
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<div className='space-y-3'>
					<div className='flex items-center'>
						<ShipmentsFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							modeOfTransport={modeOfTransport}
							onModeOfTransportChange={(v) => {
								setModeOfTransport(v);
								setPage(1);
							}}
							status={status}
							onStatusChange={(v) => {
								setStatus(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<ShipmentsTable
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

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete shipment'
				description='Are you sure you want to delete this shipment? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
