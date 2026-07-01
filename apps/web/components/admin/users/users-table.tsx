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
	onToggleStatus?: (userId: string, currentStatus: string) => void;
	onEdit?: (userId: string) => void;
	togglingUserId?: string | null;
}

export function UsersTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onToggleStatus,
	onEdit,
	togglingUserId,
}: UsersTableProps) {
	const columns = useMemo(
		() => getUsersColumns({ onToggleStatus, onEdit, togglingUserId }),
		[onToggleStatus, onEdit, togglingUserId]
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
			emptyMessage='No users found.'
		/>
	);
}
