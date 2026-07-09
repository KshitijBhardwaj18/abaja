'use client';

import type { CartonType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getCartonColumns } from './carton-columns';

interface CartonTableProps {
	data: CartonType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onRowClick: (carton: CartonType) => void;
	onEdit: (id: string) => void;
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
	onPageSizeChange,
	onRowClick,
	onEdit,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: CartonTableProps) {
	const user = useAuth();
	const columns = useMemo(
		() => getCartonColumns(user, { onEdit, onDelete }),
		[user, onEdit, onDelete]
	);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			onPageSizeChange={onPageSizeChange}
			onRowClick={onRowClick}
			emptyMessage='No cartons found.'
			stickyLastColumn={false}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
