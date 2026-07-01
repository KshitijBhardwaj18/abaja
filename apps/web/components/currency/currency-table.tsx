'use client';

import type { CurrencyType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getCurrencyColumns } from './currency-columns';

interface CurrencyTableProps {
	data: CurrencyType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function CurrencyTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: CurrencyTableProps) {
	const router = useRouter();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/currencies/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(() => getCurrencyColumns({ onDelete }), [onDelete]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			emptyMessage='No currencies found.'
			onRowClick={(row) => handleEdit(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
