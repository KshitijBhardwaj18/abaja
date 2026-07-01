'use client';

import type { DesignationType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import type { ColumnDef } from '@tanstack/react-table';
import { SquarePen } from 'lucide-react';

interface DesignationsColumnsOptions {
	onEdit?: (designationId: string) => void;
}

export function getDesignationsColumns(
	options?: DesignationsColumnsOptions
): ColumnDef<DesignationType>[] {
	return [
		{
			accessorKey: 'name',
			header: 'Name',
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.label}</span>
			),
		},
		{
			accessorKey: 'level',
			header: 'Level',
			cell: ({ row }) => <Badge variant='outline'>{row.original.level}</Badge>,
		},
		{
			accessorKey: 'description',
			header: 'Description',
			size: 400,
			cell: ({ row }) => (
				<span
					className='text-muted-foreground line-clamp-2 whitespace-normal'
					title={row.original.description || undefined}
				>
					{row.original.description || '-'}
				</span>
			),
		},
		{
			accessorKey: 'permissions',
			header: 'Permissions',
			cell: ({ row }) => {
				const count = row.original.permissions?.length ?? 0;
				return (
					<Badge variant='secondary' className='text-[11px]'>
						{count} permission{count !== 1 ? 's' : ''}
					</Badge>
				);
			},
		},
		{
			id: 'users',
			header: 'Users',
			cell: ({ row }) => {
				const count = row.original._count?.users ?? 0;
				return <span className='tabular-nums'>{count}</span>;
			},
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
					onClick={() => options?.onEdit?.(row.original.id)}
				>
					<SquarePen className='h-4 w-4 text-primary' />
				</Button>
			),
		},
	];
}
