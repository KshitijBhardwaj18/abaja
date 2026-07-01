'use client';

import type { CurrencyType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';

interface CurrencyColumnsOptions {
	onDelete?: (id: string) => void;
}

export function getCurrencyColumns(
	options?: CurrencyColumnsOptions
): ColumnDef<CurrencyType>[] {
	return [
		{
			id: 'select',
			size: 40,
			header: ({ table }) => (
				<Checkbox
					checked={
						table.getIsAllPageRowsSelected() ||
						(table.getIsSomePageRowsSelected() && 'indeterminate')
					}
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
		{
			accessorKey: 'numericIsoCode',
			header: 'Numeric Code',
			size: 120,
			cell: ({ row }) => row.original.numericIsoCode || '-',
		},
		{
			accessorKey: 'rateToOmanRial',
			header: 'Rate → OMR',
			size: 120,
			cell: ({ row }) =>
				row.original.rateToOmanRial
					? Number(row.original.rateToOmanRial).toFixed(4)
					: '-',
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 56,
			cell: ({ row }) => (
				<Button
					variant='outline'
					size='icon'
					className='shadow-none'
					onClick={() => options?.onDelete?.(row.original.id)}
				>
					<Trash2 className='h-4 w-4 text-destructive' />
				</Button>
			),
		},
	];
}
