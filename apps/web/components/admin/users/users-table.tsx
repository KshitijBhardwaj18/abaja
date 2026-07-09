'use client';

import type { UserType } from '@repo/types';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getUsersColumns } from './users-columns';

interface UsersTableProps {
	data: UserType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onEdit?: (userId: string) => void;
}

export function UsersTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onEdit,
}: UsersTableProps) {
	const columns = useMemo(() => getUsersColumns({ onEdit }), [onEdit]);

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
			emptyMessage='No users found.'
		/>
	);
}
