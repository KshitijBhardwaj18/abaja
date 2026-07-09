'use client';

import type { SupplierType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getSuppliersColumns } from './suppliers-columns';

interface SuppliersTableProps {
	data: SupplierType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onToggleStatus: (supplier: SupplierType) => void;
	togglingId: string | null;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function SuppliersTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onToggleStatus,
	togglingId,
	rowSelection,
	onRowSelectionChange,
}: SuppliersTableProps) {
	const router = useRouter();
	const user = useAuth();
	const handleView = useCallback(
		(id: string) => router.push(`/suppliers/${id}`),
		[router]
	);

	const columns = useMemo(
		() =>
			getSuppliersColumns(user, {
				onView: handleView,
				onToggleStatus,
				togglingId,
			}),
		[user, handleView, onToggleStatus, togglingId]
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
			onRowClick={(supplier) => router.push(`/suppliers/${supplier.id}`)}
			emptyMessage='No suppliers found.'
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
