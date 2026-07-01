'use client';

import type { CartonType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getCartonColumns } from './carton-columns';

interface CartonTableProps {
	data: CartonType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onRowClick: (carton: CartonType) => void;
	onDelete: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function CartonTable({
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
}: CartonTableProps) {
	const columns = useMemo(() => getCartonColumns({ onDelete }), [onDelete]);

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
			emptyMessage='No cartons found.'
			stickyLastColumn={false}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
