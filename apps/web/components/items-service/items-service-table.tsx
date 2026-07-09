'use client';

import { ItemTypeEnum } from '@repo/enums';
import type { ItemType } from '@repo/types';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { useAuth } from '@/contexts/AuthContext';
import { getItemsServiceColumns } from './items-service-columns';

interface ItemsServiceTableProps {
	variant: ItemTypeEnum;
	data: ItemType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
	rowSelection?: RowSelectionState;
	onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

export function ItemsServiceTable({
	variant,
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
}: ItemsServiceTableProps) {
	const router = useRouter();
	const isItem = variant === ItemTypeEnum.ITEM;
	const user = useAuth();
	const handleRowClick = useCallback(
		(id: string) => {
			router.push(
				isItem
					? `/master-data/items/view/${id}`
					: `/master-data/services/view/${id}`
			);
		},
		[router, isItem]
	);

	const columns = useMemo(
		() =>
			getItemsServiceColumns(user, {
				variant,
				onView: handleRowClick,
				onEdit,
				onDelete,
			}),
		[user, variant, handleRowClick, onEdit, onDelete]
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
			emptyMessage={`No ${isItem ? 'items' : 'services'} found.`}
			onRowClick={(row) => handleRowClick(row.id)}
			rowSelection={rowSelection}
			onRowSelectionChange={onRowSelectionChange}
			getRowId={(row) => row.id}
		/>
	);
}
