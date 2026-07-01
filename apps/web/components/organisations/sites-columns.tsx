'use client';

import type { SiteType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { SiteStatusCell } from './SiteStatusCell';

interface SitesColumnsOptions {
	onDelete?: (id: string) => void;
}

export function getSitesColumns(
	options?: SitesColumnsOptions
): ColumnDef<SiteType>[] {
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
		{
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => (
				<SiteStatusCell id={row.original.id} isActive={row.original.isActive} />
			),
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
