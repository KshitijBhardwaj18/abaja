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
	useDailyContractsQuery,
	useDeleteDailyContractMutation,
	useExportDailyContracts,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { DailyContractsFilters } from './daily-contracts-filters';
import { DailyContractsTable } from './daily-contracts-table';

export function DailyContractsComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [supplierId, setSupplierId] = useState<string[]>([]);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useDailyContractsQuery({
		page,
		limit: pageSize,
		search: querySearch,
		supplierId: supplierId.length > 0 ? supplierId : undefined,
	});

	const deleteMutation = useDeleteDailyContractMutation();
	const exportMutation = useExportDailyContracts();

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
			<PageHeader breadcrumbs={['Procurement', 'Daily Contracts']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Daily contracts'
					description='Recurring rate contracts — one PO each. Log purchases against a PO and mark them logged.'
					actions={
						<>
							<RoleWrapper
								permissions={[PERMISSIONS.DAILY_CONTRACTS_EXPORT.value]}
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
								permissions={[PERMISSIONS.DAILY_CONTRACTS_CREATE.value]}
							>
								<Button
									variant='outline'
									onClick={() => router.push('/daily-contracts/log-item')}
								>
									<Plus className='size-4 mr-1.5' />
									Log purchase
								</Button>
							</RoleWrapper>
							<RoleWrapper
								permissions={[PERMISSIONS.DAILY_CONTRACTS_CREATE.value]}
							>
								<Button
									onClick={() => router.push('/daily-contracts/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add new contract
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<div className='space-y-3'>
					<div className='flex items-center'>
						<DailyContractsFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							supplierId={supplierId}
							onSupplierChange={(v) => {
								setSupplierId(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<DailyContractsTable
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
				title='Delete daily contract'
				description='Are you sure you want to delete this daily contract? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
