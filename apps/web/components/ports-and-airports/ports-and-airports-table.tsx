'use client';

import type { PortAndAirportType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getPortsAndAirportsColumns } from './ports-and-airports-columns';

interface PortsAndAirportsTableProps {
	data: PortAndAirportType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function PortsAndAirportsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onEdit,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: PortsAndAirportsTableProps) {
	const user = useAuth();
	const columns = useMemo(
		() => getPortsAndAirportsColumns(user, { onEdit, onDelete }),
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
			emptyMessage='No ports or airports found.'
			onRowClick={(row) => onEdit?.(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
