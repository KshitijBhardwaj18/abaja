'use client';

import type { RequisitionType } from '@repo/types';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useRedirect } from '@/hooks/useRedirect';
import { getRequestsColumns } from './requests-columns';

interface RequestsTableProps {
	data: RequisitionType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onWithdraw: (id: string) => void;
	onDuplicate: (id: string) => void;
}

export function RequestsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onWithdraw,
	onDuplicate,
}: RequestsTableProps) {
	const { redirect } = useRedirect();
	const columns = useMemo(
		() => getRequestsColumns(onWithdraw, onDuplicate),
		[onWithdraw, onDuplicate]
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
			emptyMessage='No requests found.'
			onRowClick={handleRowClick}
		/>
	);
}
