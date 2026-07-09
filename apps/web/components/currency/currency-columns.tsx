'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, CurrencyType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';

interface CurrencyColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getCurrencyColumns(
	user: AuthContextType,
	options?: CurrencyColumnsOptions
): ColumnDef<CurrencyType>[] {
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CURRENCY_DELETE.value
	);

	const columns: ColumnDef<CurrencyType>[] = [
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
			accessorKey: 'isoCode',
			header: 'Code',
			size: 100,
			cell: ({ row }) => (
				<span className='font-mono text-sm uppercase'>
					{row.original.isoCode}
				</span>
			),
		},
		{
			accessorKey: 'currencyName',
			header: 'Currency',
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.currencyName}</span>
			),
		},
		{
			accessorKey: 'countryOrRegion',
			header: 'Country',
			cell: ({ row }) => row.original.countryOrRegion || '-',
		},
		{
			accessorKey: 'symbol',
			header: 'Symbol',
			size: 80,
			cell: ({ row }) => row.original.symbol || '-',
		},
	];

	if (canDelete) {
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
	}

	return columns;
}
