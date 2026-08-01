'use client';

import type { SupplierInvoiceType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { useRedirect } from '@/hooks/useRedirect';
import { getBillingColumns } from './billing-columns';

interface BillingTableProps {
	data: SupplierInvoiceType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onEdit: (id: string) => void;
	onDelete: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function BillingTable({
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
}: BillingTableProps) {
	const { redirect } = useRedirect();
	const user = useAuth();
	const columns = useMemo(
		() =>
			getBillingColumns({
				onEdit,
				onDelete,
				onViewPo: (poId) => redirect(`/billing/po/${poId}`),
				userPermissions: user.permissions,
			}),
		[onEdit, onDelete, redirect, user.permissions]
	);

	const handleRowClick = useCallback(
		(row: SupplierInvoiceType) => {
			redirect(`/billing/po/${row.purchaseOrder.id}`);
		},
		[redirect]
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
			emptyMessage='No invoices found.'
			stickyColumnCount={2}
			onRowClick={handleRowClick}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
