'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, UomType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';

interface UomColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getUomColumns(
	user: AuthContextType,
	options?: UomColumnsOptions
): ColumnDef<UomType>[] {
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.UOM_DELETE.value
	);

	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.UOM_UPDATE.value
	);

	const columns: ColumnDef<UomType>[] = [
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
			accessorKey: 'uom',
			header: 'UOM',
			size: 120,
			cell: ({ row }) => (
				<span className='font-mono text-sm'>{row.original.uom}</span>
			),
		},
		{
			accessorKey: 'uomDesc',
			header: 'UOM Desc.',
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.uomDesc}</span>
			),
		},
		{
			accessorKey: 'uomClass',
			header: 'UOM Class',
			cell: ({ row }) => row.original.uomClass || '-',
		},
		{
			accessorKey: 'uomClassDesc',
			header: 'UOM Class Desc.',
			cell: ({ row }) => row.original.uomClassDesc || '-',
		},
	];

	if (canUpdate || canDelete) {
		columns.push({
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options?.onEdit?.(row.original.id)}
					onDelete={() => options?.onDelete?.(row.original.id)}
					canDelete={canDelete}
					canEdit={canUpdate}
				/>
			),
		});
	}

	return columns;
}
