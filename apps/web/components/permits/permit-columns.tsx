'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, PermitType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Checkbox } from '@repo/ui/components/checkbox';
import { cn } from '@repo/ui/lib/utils';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { PERMIT_STATUS_BADGE } from './permit-status-config';

interface PermitColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getPermitColumns(
	user: AuthContextType,
	options?: PermitColumnsOptions
): ColumnDef<PermitType>[] {
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.PERMITS_DELETE.value
	);

	const columns: ColumnDef<PermitType>[] = [
		{
			id: 'select',
			size: 30,
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
					onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
					aria-label='Select all'
				/>
			),
			cell: ({ row }) => (
				<Checkbox
					checked={row.getIsSelected()}
					onCheckedChange={(v) => row.toggleSelected(!!v)}
					aria-label='Select row'
					onClick={(e) => e.stopPropagation()}
				/>
			),
		},
		{
			accessorKey: 'hsCode',
			header: 'HS Code',
			size: 110,
			cell: ({ row }) => (
				<span className='font-medium tabular-nums'>{row.original.hsCode}</span>
			),
		},
		{
			id: 'importer',
			header: 'Importer',
			size: 220,
			cell: ({ row }) => row.original.organisation.name,
		},
		{
			accessorKey: 'itemDescription',
			header: 'Item',
			size: 340,
			cell: ({ row }) => (
				<span className='line-clamp-1'>{row.original.itemDescription}</span>
			),
		},
		{
			accessorKey: 'originalQty',
			header: 'Original',
			size: 130,
			cell: ({ row }) => (
				<span className='tabular-nums'>
					{row.original.originalQty
						? Number(row.original.originalQty).toLocaleString()
						: '-'}{' '}
					{row.original.originalUom && (
						<span className='text-muted-foreground text-xs'>
							{row.original.originalUom}
						</span>
					)}
				</span>
			),
		},
		{
			accessorKey: 'availableQty',
			header: 'Available',
			size: 130,
			cell: ({ row }) => (
				<span className='tabular-nums'>
					{row.original.availableQty !== null &&
					row.original.availableQty !== undefined
						? Number(row.original.availableQty).toLocaleString()
						: '-'}{' '}
					{row.original.availableUom && (
						<span className='text-muted-foreground text-xs'>
							{row.original.availableUom}
						</span>
					)}
				</span>
			),
		},
		{
			accessorKey: 'expiryDate',
			header: 'Expiry',
			size: 130,
			cell: ({ row }) =>
				row.original.expiryDate
					? format(new Date(row.original.expiryDate), 'dd MMM yyyy')
					: '-',
		},
		{
			accessorKey: 'updatedAt',
			header: 'Updated',
			size: 130,
			cell: ({ row }) =>
				format(new Date(row.original.updatedAt), 'dd MMM yyyy'),
		},
		{
			accessorKey: 'status',
			header: 'Status',
			size: 120,
			cell: ({ row }) => {
				const config = PERMIT_STATUS_BADGE[row.original.status];
				if (!config) return null;
				return (
					<Badge
						className={cn(
							'rounded-md px-3 py-0.5 text-xs font-semibold',
							config.className
						)}
					>
						{config.label}
					</Badge>
				);
			},
		},
	];

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => (
			<TableActionsMenu
				onEdit={() => options?.onEdit?.(row.original.id)}
				onDelete={() => options?.onDelete?.(row.original.id)}
				canDelete={canDelete}
			/>
		),
	});

	return columns;
}
