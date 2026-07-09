'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, SiteType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { SiteStatusCell } from './SiteStatusCell';

interface SitesColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getSitesColumns(
	user: AuthContextType,
	options?: SitesColumnsOptions
): ColumnDef<SiteType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_DELETE.value
	);

	const columns: ColumnDef<SiteType>[] = [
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
			header: 'Name',
			size: 280,
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.name}</span>
			),
		},
		{
			id: 'org',
			header: 'Org',
			size: 240,
			cell: ({ row }) => row.original.organisation?.name ?? '—',
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => (
				<SiteStatusCell id={row.original.id} isActive={row.original.isActive} />
			),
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
