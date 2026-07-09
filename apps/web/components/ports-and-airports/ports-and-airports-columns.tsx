'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, PortAndAirportType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';

interface PortsAndAirportsColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getPortsAndAirportsColumns(
	user: AuthContextType,
	options?: PortsAndAirportsColumnsOptions
): ColumnDef<PortAndAirportType>[] {
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.PORTS_AND_AIRPORTS_DELETE.value
	);

	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.PORTS_AND_AIRPORTS_UPDATE.value
	);

	const columns: ColumnDef<PortAndAirportType>[] = [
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
			cell: ({ row }) => (
				<span className='font-medium uppercase'>{row.original.code}</span>
			),
		},
		{
			accessorKey: 'type',
			header: 'Type',
			cell: ({ row }) => {
				const type = row.original.type;
				return (
					<div className='flex items-center gap-2'>
						<span
							className={`inline-block size-2 rounded-full ${type === 'PORT' ? 'bg-blue-500' : 'bg-amber-500'}`}
						/>
						<span>{type === 'PORT' ? 'Sea port' : 'Airport'}</span>
					</div>
				);
			},
		},
		{
			accessorKey: 'name',
			header: 'Name (POL / POD)',
		},
		{
			accessorKey: 'city',
			header: 'City',
			cell: ({ row }) => row.original.city || '-',
		},
		{
			accessorKey: 'country',
			header: 'Country',
			cell: ({ row }) => row.original.country || '-',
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
