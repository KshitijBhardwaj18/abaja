'use client';

import type { PermitType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getPermitColumns } from './permit-columns';

interface PermitTableProps {
	data: PermitType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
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
	onPageSizeChange,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: PermitTableProps) {
	const user = useAuth();
	const router = useRouter();
	const handleEdit = useCallback(
		(id: string) => router.push(`/master-data/permits/edit/${id}`),
		[router]
	);

	const columns = useMemo(
		() => getPermitColumns(user, { onEdit: handleEdit, onDelete }),
		[user, handleEdit, onDelete]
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
			onRowClick={(row) => handleEdit(row.id)}
			emptyMessage='No permits found.'
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
