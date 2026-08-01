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
	useCashPurchasesQuery,
	useDeleteCashPurchaseMutation,
	useExportCashPurchases,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { CashPurchasesFilters } from './cash-purchases-filters';
import { CashPurchasesTable } from './cash-purchases-table';

export function CashPurchasesComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [organisationId, setOrganisationId] = useState<string[]>([]);
	const [handlerId, setHandlerId] = useState<string[]>([]);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useCashPurchasesQuery({
		page,
		limit: pageSize,
		search: querySearch,
		organisationId: organisationId.length > 0 ? organisationId : undefined,
		handlerId: handlerId.length > 0 ? handlerId : undefined,
	});

	const deleteMutation = useDeleteCashPurchaseMutation();
	const exportMutation = useExportCashPurchases();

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
			<PageHeader breadcrumbs={['Procurement', 'Cash Purchases']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Cash purchases'
					description='Ad-hoc local buys logged directly — item, supplier, total spent and receipt.'
					actions={
						<>
							<RoleWrapper
								permissions={[PERMISSIONS.CASH_PURCHASES_EXPORT.value]}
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
								permissions={[PERMISSIONS.CASH_PURCHASES_CREATE.value]}
							>
								<Button
									onClick={() => router.push('/cash-purchases/new')}
									className='text-white'
								>
									<Plus className='size-4 mr-1.5' />
									Add cash purchase
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<div className='space-y-3'>
					<div className='flex items-center'>
						<CashPurchasesFilters
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							organisationId={organisationId}
							onOrganisationChange={(v) => {
								setOrganisationId(v);
								setPage(1);
							}}
							handlerId={handlerId}
							onHandlerChange={(v) => {
								setHandlerId(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<CashPurchasesTable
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
				title='Delete cash purchase'
				description='Are you sure you want to delete this cash purchase? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
