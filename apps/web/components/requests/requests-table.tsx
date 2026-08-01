'use client';

import type { RequisitionType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { useRedirect } from '@/hooks/useRedirect';
import { getRequestsColumns } from './requests-columns';

interface RequestsTableProps {
	data: RequisitionType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onWithdraw: (id: string) => void;
	onDuplicate: (id: string) => void;
	isPinned: (id: string) => boolean;
	onTogglePin: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function RequestsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onWithdraw,
	onDuplicate,
	isPinned,
	onTogglePin,
	rowSelection,
	onRowSelectionChange,
}: RequestsTableProps) {
	const { redirect } = useRedirect();
	const user = useAuth();

	const columns = useMemo(
		() =>
			getRequestsColumns(user, {
				onWithdraw,
				onDuplicate,
				isPinned,
				onTogglePin,
			}),
		[user, onWithdraw, onDuplicate, isPinned, onTogglePin]
	);

	const handleRowClick = useCallback(
		(row: RequisitionType) => {
			redirect(`/requests/view/${row.id}`);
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
			emptyMessage='No requests found.'
			stickyColumnCount={2}
			onRowClick={handleRowClick}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
