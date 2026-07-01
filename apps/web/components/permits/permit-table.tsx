'use client';

import type { PermitType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getPermitColumns } from './permit-columns';

interface PermitTableProps {
	data: PermitType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onRowClick: (permit: PermitType) => void;
	onDelete: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function PermitTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onRowClick,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: PermitTableProps) {
	const columns = useMemo(() => getPermitColumns({ onDelete }), [onDelete]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			onRowClick={onRowClick}
			emptyMessage='No permits found.'
			stickyLastColumn={false}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
