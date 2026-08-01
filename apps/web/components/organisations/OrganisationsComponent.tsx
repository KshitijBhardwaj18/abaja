'use client';

import type { RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useDeleteOrganisationMutation,
	useOrganisationsQuery,
} from '@/queries';
import { OrganisationsFilters } from './OrganisationsFilters';
import { OrganisationsTable } from './organisations-table';

interface OrganisationsComponentProps {
	onSelectedIdsChange?: (ids: string[]) => void;
}

export function OrganisationsComponent({
	onSelectedIdsChange,
}: OrganisationsComponentProps) {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [search, setSearch] = useState('');
	const [fmFilter, setFmFilter] = useState('ALL');
	const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;
	const queryCategoryId =
		categoryFilter.length === 1 ? categoryFilter[0] : undefined;
	const queryFM =
		fmFilter === 'true' ? true : fmFilter === 'false' ? false : undefined;

	const { data, isLoading } = useOrganisationsQuery({
		page,
		limit: pageSize,
		search: querySearch,
		categoryId: queryCategoryId,
		isFMApprovalRequired: queryFM,
	});

	const deleteMutation = useDeleteOrganisationMutation();

	const items = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleRowSelectionChange = (
		updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState)
	) => {
		const next =
			typeof updater === 'function' ? updater(rowSelection) : updater;
		setRowSelection(next);
		onSelectedIdsChange?.(Object.keys(next).filter((k) => next[k]));
	};

	const handleView = (id: string) => {
		router.push(`/master-data/organisations/view/${id}`);
	};

	const handleEdit = (id: string) => {
		router.push(`/master-data/organisations/edit/${id}`);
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
			<div className='space-y-3'>
				<div className='flex items-center'>
					<OrganisationsFilters
						search={search}
						onSearchChange={(v) => {
							setSearch(v);
							setPage(1);
						}}
						fmFilter={fmFilter}
						onFmFilterChange={(v) => {
							setFmFilter(v);
							setPage(1);
						}}
						categoryFilter={categoryFilter}
						onCategoryFilterChange={(v) => {
							setCategoryFilter(v);
							setPage(1);
						}}
					/>
					<SelectionIndicator
						count={selectedIds.length}
						onClear={() => {
							setRowSelection({});
							onSelectedIdsChange?.([]);
						}}
					/>
				</div>
				<OrganisationsTable
					data={items}
					isLoading={isLoading}
					page={page}
					totalCount={totalCount}
					pageSize={pageSize}
					onPageChange={setPage}
					onPageSizeChange={setPageSize}
					onView={handleView}
					onEdit={handleEdit}
					onDelete={(id) => setDeleteId(id)}
					rowSelection={rowSelection}
					onRowSelectionChange={handleRowSelectionChange}
				/>
			</div>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete organisation'
				description='Are you sure you want to delete this organisation? All sites and category links will also be removed. This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
