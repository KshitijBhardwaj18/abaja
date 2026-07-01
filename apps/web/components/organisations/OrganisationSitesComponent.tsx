'use client';

import type { RowSelectionState } from '@tanstack/react-table';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useDeleteSiteMutation, useSitesQuery } from '@/queries';
import { SitesFilters } from './SitesFilters';
import { SitesTable } from './sites-table';

const PAGE_SIZE = 10;

interface OrganisationSitesComponentProps {
	onSelectedIdsChange?: (ids: string[]) => void;
}

export function OrganisationSitesComponent({
	onSelectedIdsChange,
}: OrganisationSitesComponentProps) {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useSitesQuery({
		page,
		limit: PAGE_SIZE,
		search: querySearch,
	});

	const deleteMutation = useDeleteSiteMutation();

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
				<SitesFilters
					search={search}
					onSearchChange={(v) => {
						setSearch(v);
						setPage(1);
					}}
				/>

				<SitesTable
					data={items}
					isLoading={isLoading}
					page={page}
					totalCount={totalCount}
					pageSize={PAGE_SIZE}
					onPageChange={setPage}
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
				title='Delete site'
				description='Are you sure you want to delete this site? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
