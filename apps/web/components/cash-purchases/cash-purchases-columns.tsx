'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, CashPurchaseListItem } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { formatDate, getCompactTimeAgo, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';

interface CashPurchasesColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getCashPurchasesColumns(
	user: AuthContextType,
	options?: CashPurchasesColumnsOptions
): ColumnDef<CashPurchaseListItem>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CASH_PURCHASES_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CASH_PURCHASES_DELETE.value
	);

	const columns: ColumnDef<CashPurchaseListItem>[] = [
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
			accessorKey: 'cpNumber',
			header: 'Number',
			size: 150,
			cell: ({ row }) => (
				<span className='font-mono text-sm font-medium'>
					{row.original.cpNumber}
				</span>
			),
		},
		{
			id: 'requisition',
			header: 'Requisition',
			size: 160,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>
					{row.original.requisition?.requisitionNumber ?? '—'}
				</span>
			),
		},
		{
			id: 'item',
			header: 'Item',
			size: 220,
			cell: ({ row }) => {
				const items = row.original.items ?? [];
				if (items.length === 0) return '—';
				const firstName = items[0]?.item?.name ?? '—';
				const extra = items.length - 1;
				return (
					<span className='text-sm font-medium truncate block max-w-[200px]'>
						{firstName}
						{extra > 0 && (
							<span className='text-muted-foreground font-normal ml-1'>
								+{extra} more
							</span>
						)}
					</span>
				);
			},
		},
		{
			id: 'supplier',
			header: 'Supplier',
			size: 180,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground truncate block max-w-[170px]'>
					{row.original.supplier?.name ?? '—'}
				</span>
			),
		},
		{
			id: 'purchaseDate',
			header: 'Date',
			size: 120,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>
					{formatDate(row.original.purchaseDate) ?? '—'}
				</span>
			),
		},
		{
			id: 'updated',
			header: 'Updated',
			size: 100,
			cell: ({ row }) => {
				const date = new Date(row.original.updatedAt);
				return (
					<Tooltip>
						<TooltipTrigger asChild>
							<span className='text-xs text-muted-foreground cursor-default border-b border-dashed border-muted-foreground/40'>
								{getCompactTimeAgo(date)}
							</span>
						</TooltipTrigger>
						<TooltipContent side='top'>
							Last updated on {formatDate(date)}
						</TooltipContent>
					</Tooltip>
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
					onView={() => options?.onView?.(row.original.id)}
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
