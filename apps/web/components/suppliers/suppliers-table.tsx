'use client';

import type { SupplierType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getSuppliersColumns } from './suppliers-columns';

interface SuppliersTableProps {
	data: SupplierType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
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
	onToggleStatus,
	togglingId,
	rowSelection,
	onRowSelectionChange,
}: SuppliersTableProps) {
	const router = useRouter();
	const columns = useMemo(
		() => getSuppliersColumns({ onToggleStatus, togglingId }),
		[onToggleStatus, togglingId]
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
			onRowClick={(supplier) => router.push(`/suppliers/${supplier.id}`)}
			emptyMessage='No suppliers found.'
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
