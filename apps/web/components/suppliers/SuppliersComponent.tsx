'use client';

import { PERMISSIONS } from '@repo/constants';
import type { SuppliersQueryParams, SupplierType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus, Upload } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useExportSuppliers,
	useSuppliersQuery,
	useToggleSupplierStatusMutation,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { SuppliersFilters } from './suppliers-filters';
import { SuppliersMetrics } from './suppliers-metrics';
import { SuppliersTable } from './suppliers-table';
import { UploadSuppliersDialog } from './UploadSuppliersDialog';

export function SuppliersComponent() {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
	const [countryFilter, setCountryFilter] = useState('');
	const [pendingToggle, setPendingToggle] = useState<SupplierType | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;
	const queryCategoryId =
		categoryFilter.length === 1 ? categoryFilter[0] : undefined;
	const queryStatus =
		statusFilter === 'ALL'
			? undefined
			: (statusFilter as SuppliersQueryParams['status']);
	const queryCountry = countryFilter || undefined;

	const { data, isLoading } = useSuppliersQuery({
		page,
		limit: pageSize,
		search: querySearch,
		status: queryStatus,
		country: queryCountry,
		categoryId: queryCategoryId,
	});

	const exportMutation = useExportSuppliers();
	const toggleStatus = useToggleSupplierStatusMutation();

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

	const isDeactivating = pendingToggle?.status === 'ACTIVE';

	const confirmToggle = () => {
		if (!pendingToggle) return;
		toggleStatus.mutate(pendingToggle.id, {
			onSettled: () => setPendingToggle(null),
		});
	};

	const handleExport = () => {
		exportMutation.mutate({ ids: selectedIds });
	};

	const resetPage = () => setPage(1);

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Supplier Master']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Supplier Master'
					description='Suppliers, onboarding status and performance signals.'
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.SUPPLIERS_IMPORT.value]}>
								<Button variant='outline' onClick={() => setShowUpload(true)}>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.SUPPLIERS_EXPORT.value]}>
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
							<RoleWrapper permissions={[PERMISSIONS.SUPPLIERS_CREATE.value]}>
								<Button asChild className='text-white'>
									<Link href='/suppliers/new'>
										<Plus className='size-4 mr-1.5' />
										Add Supplier
									</Link>
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<SuppliersMetrics />

				<div className='space-y-3'>
					<div className='flex items-center'>
						<SuppliersFilters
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
							categoryFilter={categoryFilter}
							onCategoryFilterChange={(v) => {
								setCategoryFilter(v);
								resetPage();
							}}
							countryFilter={countryFilter}
							onCountryFilterChange={(v) => {
								setCountryFilter(v);
								resetPage();
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<SuppliersTable
						data={items}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
						onToggleStatus={setPendingToggle}
						togglingId={toggleStatus.isPending ? toggleStatus.variables : null}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadSuppliersDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={pendingToggle !== null}
				onOpenChange={(open) => {
					if (!open) setPendingToggle(null);
				}}
				title={`${isDeactivating ? 'Deactivate' : 'Activate'} supplier?`}
				description={
					isDeactivating
						? `"${pendingToggle?.name}" will be marked inactive and excluded from active supplier workflows. You can reactivate it anytime.`
						: `"${pendingToggle?.name}" will be marked active.`
				}
				confirmLabel={isDeactivating ? 'Deactivate' : 'Activate'}
				confirmVariant={isDeactivating ? 'destructive' : 'default'}
				isPending={toggleStatus.isPending}
				onConfirm={confirmToggle}
			/>
		</>
	);
}
