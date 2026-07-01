'use client';

import type { PortAndAirportType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';

interface PortsAndAirportsColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getPortsAndAirportsColumns(
	options?: PortsAndAirportsColumnsOptions
): ColumnDef<PortAndAirportType>[] {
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
