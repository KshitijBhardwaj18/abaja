'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, DailyContractListItem } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatCurrency, formatDate, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';

interface DailyContractsColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getDailyContractsColumns(
	user: AuthContextType,
	options?: DailyContractsColumnsOptions
): ColumnDef<DailyContractListItem>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.DAILY_CONTRACTS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.DAILY_CONTRACTS_DELETE.value
	);

	const columns: ColumnDef<DailyContractListItem>[] = [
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
			accessorKey: 'dcNumber',
			header: 'PO',
			size: 140,
			cell: ({ row }) => (
				<span className='font-mono text-sm font-medium'>
					{row.original.dcNumber}
				</span>
			),
		},
		{
			id: 'supplier',
			header: 'Supplier',
			size: 200,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground truncate block max-w-[190px]'>
					{row.original.supplier?.name ?? '—'}
				</span>
			),
		},
		{
			id: 'organisation',
			header: 'Org',
			size: 200,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground truncate block max-w-[190px]'>
					{row.original.organisation?.name ?? '—'}
				</span>
			),
		},
		{
			id: 'issueDate',
			header: 'Issued',
			size: 130,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>
					{formatDate(row.original.issueDate) ?? '—'}
				</span>
			),
		},
		{
			id: 'totalAmount',
			header: () => <span className=' block'>Total (OMR)</span>,
			size: 150,
			cell: ({ row }) => (
				<span className='text-sm font-semibold tabular-nums  block'>
					{formatCurrency(Number(row.original.contractAmount))}
				</span>
			),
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
