'use client';

import type { CashPurchaseListItem } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getCashPurchasesColumns } from './cash-purchases-columns';

interface CashPurchasesTableProps {
	data: CashPurchaseListItem[];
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

export function CashPurchasesTable({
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
}: CashPurchasesTableProps) {
	const router = useRouter();
	const user = useAuth();

	const handleView = useCallback(
		(id: string) => {
			router.push(`/cash-purchases/view/${id}`);
		},
		[router]
	);

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/cash-purchases/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(
		() =>
			getCashPurchasesColumns(user, {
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
			emptyMessage='No cash purchases found.'
			onRowClick={(row) => handleView(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
