'use client';

import type { CategoryType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getCategoriesColumns } from './categories-columns';

interface CategoriesTableProps {
	data: CategoryType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function CategoriesTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: CategoriesTableProps) {
	const router = useRouter();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/categories/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(() => getCategoriesColumns({ onDelete }), [onDelete]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			emptyMessage='No categories found.'
			onRowClick={(row) => handleEdit(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
