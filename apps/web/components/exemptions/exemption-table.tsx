'use client';

import type { ExemptionType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getExemptionColumns } from './exemption-columns';

interface ExemptionTableProps {
	data: ExemptionType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onRowClick: (exemption: ExemptionType) => void;
	onDelete: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function ExemptionTable({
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
}: ExemptionTableProps) {
	const columns = useMemo(() => getExemptionColumns({ onDelete }), [onDelete]);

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
			emptyMessage='No exemptions found.'
			stickyLastColumn={false}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
