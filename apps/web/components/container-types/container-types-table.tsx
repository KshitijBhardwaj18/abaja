'use client';

import type { ContainerTypeType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getContainerTypesColumns } from './container-types-columns';

interface ContainerTypesTableProps {
	data: ContainerTypeType[];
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

export function ContainerTypesTable({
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
}: ContainerTypesTableProps) {
	const router = useRouter();
	const user = useAuth();

	const handleEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/container-types/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(
		() => getContainerTypesColumns(user, { onEdit: handleEdit, onDelete }),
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
			emptyMessage='No container types found.'
			onRowClick={(row) => handleEdit(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
