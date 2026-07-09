'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AirlineType, AuthContextType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { AirlineStatusCell } from './AirlineStatusCell';

interface AirlinesColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getAirlinesColumns(
	user: AuthContextType,
	options?: AirlinesColumnsOptions
): ColumnDef<AirlineType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.AIRLINES_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.AIRLINES_DELETE.value
	);

	const columns: ColumnDef<AirlineType>[] = [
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
			header: 'Airline',
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.name}</span>
			),
		},
		{
			accessorKey: 'country',
			header: 'Country',
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <AirlineStatusCell airline={row.original} />,
		});
	}

	if (canUpdate || canDelete) {
		columns.push({
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options?.onEdit?.(row.original.id)}
					canEdit={canUpdate}
					onDelete={() => options?.onDelete?.(row.original.id)}
					canDelete={canDelete}
				/>
			),
		});
	}

	return columns;
}
