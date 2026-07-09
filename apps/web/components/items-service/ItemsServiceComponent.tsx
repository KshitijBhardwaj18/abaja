'use client';

import { PERMISSIONS } from '@repo/constants/dist';
import { ItemStatusEnum, ItemTypeEnum } from '@repo/enums';
import type { ItemType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus, Upload } from 'lucide-react';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import { useRedirect } from '@/hooks/useRedirect';
import {
	useDeleteItemMutation,
	useExportItems,
	useItemsQuery,
} from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { ItemsServiceFilters } from './items-service-filters';
import { ItemsServiceMetrics } from './items-service-metrics';
import { ItemsServiceTable } from './items-service-table';
import { UploadItemsDialog } from './UploadItemsDialog';

interface ItemsServiceComponentProps {
	variant: ItemTypeEnum;
}

export function ItemsServiceComponent({ variant }: ItemsServiceComponentProps) {
	const isItem = variant === ItemTypeEnum.ITEM;
	const { redirect } = useRedirect();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;
	const queryCategoryId =
		categoryFilter.length === 1 ? categoryFilter[0] : undefined;
	const queryStatus =
		statusFilter !== 'ALL' ? (statusFilter as ItemStatusEnum) : undefined;

	const { data, isLoading } = useItemsQuery({
		page,
		limit: pageSize,
		type: variant,
		search: querySearch,
		categoryId: queryCategoryId,
		status: queryStatus,
	});

	const deleteMutation = useDeleteItemMutation();
	const exportMutation = useExportItems();

	const items = (data?.data ?? []) as ItemType[];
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
		redirect(isItem ? '/master-data/items/new' : '/master-data/services/new');
	};

	const handleEdit = (id: string) => {
		redirect(
			isItem
				? `/master-data/items/edit/${id}`
				: `/master-data/services/edit/${id}`
		);
	};

	const handleExport = () => {
		exportMutation.mutate({
			type: variant,
			ids: selectedIds,
		});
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
			<PageHeader
				breadcrumbs={['Master Data', isItem ? 'Items' : 'Services']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title={isItem ? 'Items' : 'Services'}
					description={
						isItem
							? 'The item catalogue codes, units, pricing history and approval.'
							: "The service catalogue reference number, category, where it's used and approval."
					}
					actions={
						<>
							<RoleWrapper permissions={[PERMISSIONS.ITEMS_IMPORT.value]}>
								<Button variant='outline' onClick={() => setShowUpload(true)}>
									<Upload className='size-4 mr-1.5' />
									Import
								</Button>
							</RoleWrapper>
							<RoleWrapper permissions={[PERMISSIONS.ITEMS_EXPORT.value]}>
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
							<RoleWrapper permissions={[PERMISSIONS.ITEMS_CREATE.value]}>
								<Button onClick={handleAdd} className='text-white'>
									<Plus className='size-4 mr-1.5' />
									Add new {isItem ? 'item' : 'service'}
								</Button>
							</RoleWrapper>
						</>
					}
				/>

				<ItemsServiceMetrics variant={variant} />

				<div className='space-y-3'>
					<div className='flex items-center'>
						<ItemsServiceFilters
							variant={variant}
							search={search}
							onSearchChange={(v) => {
								setSearch(v);
								setPage(1);
							}}
							categoryFilter={categoryFilter}
							onCategoryFilterChange={(v) => {
								setCategoryFilter(v);
								setPage(1);
							}}
							statusFilter={statusFilter}
							onStatusFilterChange={(v) => {
								setStatusFilter(v);
								setPage(1);
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<ItemsServiceTable
						variant={variant}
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

			<UploadItemsDialog
				variant={variant}
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title={`Delete ${isItem ? 'item' : 'service'}`}
				description={`Are you sure you want to delete this ${isItem ? 'item' : 'service'}? This action cannot be undone.`}
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
