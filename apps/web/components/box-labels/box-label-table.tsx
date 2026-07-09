'use client';

import type { BoxLabelType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getBoxLabelColumns } from './box-label-columns';

interface BoxLabelTableProps {
	data: BoxLabelType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onRowClick: (boxLabel: BoxLabelType) => void;
	onDelete: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function BoxLabelTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onRowClick,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: BoxLabelTableProps) {
	const user = useAuth();
	const router = useRouter();

	const onEdit = useCallback(
		(id: string) => {
			router.push(`/master-data/box-labels/edit/${id}`);
		},
		[router]
	);

	const columns = useMemo(
		() => getBoxLabelColumns(user, { onDelete, onEdit }),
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
			onRowClick={onRowClick}
			emptyMessage='No box/labels found.'
			stickyLastColumn={false}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
