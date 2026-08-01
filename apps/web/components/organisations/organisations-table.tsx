'use client';

import type { OrganisationType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getOrganisationsColumns } from './organisations-columns';

interface OrganisationsTableProps {
	data: OrganisationType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function OrganisationsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onView,
	onEdit,
	onDelete,
	rowSelection,
	onRowSelectionChange,
}: OrganisationsTableProps) {
	const user = useAuth();
	const columns = useMemo(
		() => getOrganisationsColumns(user, { onView, onEdit, onDelete }),
		[user, onView, onEdit, onDelete]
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
			emptyMessage='No organisations found.'
			onRowClick={(row) => onView?.(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
