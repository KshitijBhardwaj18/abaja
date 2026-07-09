'use client';

import type { ExemptionType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getExemptionColumns } from './exemption-columns';

interface ExemptionTableProps {
	data: ExemptionType[];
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

export function ExemptionTable({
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
}: ExemptionTableProps) {
	const user = useAuth();
	const router = useRouter();

	const handleEdit = useCallback(
		(id: string) => router.push(`/master-data/exemptions/edit/${id}`),
		[router]
	);

	const columns = useMemo(
		() => getExemptionColumns(user, { onEdit: handleEdit, onDelete }),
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
			emptyMessage='No exemptions found.'
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
