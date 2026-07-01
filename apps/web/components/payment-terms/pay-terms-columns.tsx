'use client';

import type { PayTermType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { PayTermStatusCell } from './PayTermStatusCell';

interface PayTermsColumnsOptions {
	onDelete?: (id: string) => void;
}

export function getPayTermsColumns(
	options?: PayTermsColumnsOptions
): ColumnDef<PayTermType>[] {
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
			accessorKey: 'description',
			header: 'Description',
			cell: ({ row }) => row.original.description,
		},
		{
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <PayTermStatusCell payTerm={row.original} />,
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
