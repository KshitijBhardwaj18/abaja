'use client';

import type { PayTermType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getPayTermsColumns } from './pay-terms-columns';

interface PayTermsTableProps {
	data: PayTermType[];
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

export function PayTermsTable({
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
}: PayTermsTableProps) {
	const router = useRouter();
	const user = useAuth();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/payment-terms/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(
		() => getPayTermsColumns(user, { onEdit: handleEdit, onDelete }),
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
			emptyMessage='No payment terms found.'
			onRowClick={(row) => handleEdit(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
