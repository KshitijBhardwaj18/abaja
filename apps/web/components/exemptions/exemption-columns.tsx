'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, ExemptionType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Checkbox } from '@repo/ui/components/checkbox';
import { cn } from '@repo/ui/lib/utils';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { EXEMPTION_STATUS_BADGE } from './exemption-status-config';

interface ExemptionColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getExemptionColumns(
	user: AuthContextType,
	options?: ExemptionColumnsOptions
): ColumnDef<ExemptionType>[] {
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.EXEMPTIONS_DELETE.value
	);

	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.EXEMPTIONS_UPDATE.value
	);

	const columns: ColumnDef<ExemptionType>[] = [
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
			id: 'trader',
			header: 'Trader',
			size: 220,
			cell: ({ row }) => row.original.organisation.name,
		},
		{
			accessorKey: 'category',
			header: 'Category',
			size: 200,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>{row.original.category}</span>
			),
		},
		{
			accessorKey: 'itemDescription',
			header: 'Item',
			size: 300,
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
						: '—'}{' '}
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
						: '—'}{' '}
					{row.original.availableUom && (
						<span className='text-muted-foreground text-xs'>
							{row.original.availableUom}
						</span>
					)}
				</span>
			),
		},
		{
			accessorKey: 'status',
			header: 'Status',
			size: 120,
			cell: ({ row }) => {
				const config = EXEMPTION_STATUS_BADGE[row.original.status];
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

	if (canUpdate || canDelete) {
		columns.push({
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options?.onEdit?.(row.original.id)}
					onDelete={() => options?.onDelete?.(row.original.id)}
					canEdit={canUpdate}
					canDelete={canDelete}
				/>
			),
		});
	}

	return columns;
}
