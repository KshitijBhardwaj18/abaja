'use client';

import type { SiteType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getSitesColumns } from './sites-columns';

interface SitesTableProps {
	data: SiteType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function SitesTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: SitesTableProps) {
	const router = useRouter();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/organisations/sites/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(() => getSitesColumns({ onDelete }), [onDelete]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			emptyMessage='No sites found.'
			rowSelection={rowSelection}
			onRowClick={(row) => handleEdit(row.id)}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
