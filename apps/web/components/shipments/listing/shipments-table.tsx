'use client';

import type { FreightRequestType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getShipmentsColumns } from './shipments-columns';

interface ShipmentsTableProps {
	data: FreightRequestType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function ShipmentsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: ShipmentsTableProps) {
	const router = useRouter();
	const user = useAuth();

	const handleView = useCallback(
		(id: string) => {
			router.push(`/shipments/${id}`);
		},
		[router]
	);

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/shipments/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(
		() =>
			getShipmentsColumns(user, {
				onView: handleView,
				onEdit: handleEdit,
				onDelete,
			}),
		[user, handleView, handleEdit, onDelete]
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
			emptyMessage='No shipments found.'
			onRowClick={(row) => handleView(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
