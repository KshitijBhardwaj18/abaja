'use client';

import type { AirlineType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getAirlinesColumns } from './airlines-columns';

interface AirlinesTableProps {
	data: AirlineType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function AirlinesTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: AirlinesTableProps) {
	const router = useRouter();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/airlines/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(() => getAirlinesColumns({ onDelete }), [onDelete]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			emptyMessage='No airlines found.'
			onRowClick={(row) => handleEdit(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
