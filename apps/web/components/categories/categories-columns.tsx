'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, CategoryType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { CategoryStatusCell } from './CategoryStatusCell';

interface CategoriesColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getCategoriesColumns(
	user: AuthContextType,
	options?: CategoriesColumnsOptions
): ColumnDef<CategoryType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CATEGORIES_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CATEGORIES_DELETE.value
	);

	const columns: ColumnDef<CategoryType>[] = [
		{
			id: 'select',
			size: 30,
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
					onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
					aria-label='Select all'
				/>
			),
			cell: ({ row }) => (
				<Checkbox
					checked={row.getIsSelected()}
					onCheckedChange={(value) => row.toggleSelected(!!value)}
					aria-label='Select row'
				/>
			),
			enableSorting: false,
			enableHiding: false,
		},
		{
			accessorKey: 'code',
			header: 'Code',
			size: 120,
			cell: ({ row }) => (
				<span className='font-mono text-sm'>{row.original.code}</span>
			),
		},
		{
			accessorKey: 'name',
			header: 'Category',
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <CategoryStatusCell category={row.original} />,
		});
	}

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => (
			<TableActionsMenu
				onView={() => options?.onView?.(row.original.id)}
				onEdit={() => options?.onEdit?.(row.original.id)}
				canEdit={canUpdate}
				onDelete={() => options?.onDelete?.(row.original.id)}
				canDelete={canDelete}
			/>
		),
	});

	return columns;
}
