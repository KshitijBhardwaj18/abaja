'use client';

import type { CartonType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import { cn } from '@repo/ui/lib/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { CARTON_STATUS_BADGE } from './carton-status-config';

interface CartonColumnsOptions {
	onDelete?: (id: string) => void;
}

export function getCartonColumns(
	options?: CartonColumnsOptions
): ColumnDef<CartonType>[] {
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
			accessorKey: 'code',
			header: 'Code',
			size: 120,
			cell: ({ row }) => (
				<span className='font-medium tabular-nums'>{row.original.code}</span>
			),
		},
		{
			accessorKey: 'name',
			header: 'Carton',
			size: 220,
			cell: ({ row }) => (
				<span className='line-clamp-1'>{row.original.name ?? '—'}</span>
			),
		},
		{
			accessorKey: 'boxType',
			header: 'Box type',
			size: 130,
			cell: ({ row }) => row.original.boxType ?? '—',
		},
		{
			accessorKey: 'fluteType',
			header: 'Flute',
			size: 80,
			cell: ({ row }) => row.original.fluteType ?? '—',
		},
		{
			accessorKey: 'plyCount',
			header: 'Ply',
			size: 70,
			cell: ({ row }) =>
				row.original.plyCount != null ? row.original.plyCount : '—',
		},
		{
			id: 'dimensions',
			header: 'Dimensions',
			size: 160,
			cell: ({ row }) => {
				const { lengthMm, widthMm, heightMm } = row.original;
				if (!lengthMm && !widthMm && !heightMm) return '—';
				return (
					<span className='tabular-nums text-sm'>
						{lengthMm ?? '?'}×{widthMm ?? '?'}×{heightMm ?? '?'} mm
					</span>
				);
			},
		},
		{
			id: 'organisation',
			header: 'Organisation',
			size: 120,
			cell: ({ row }) => row.original.organisation.code,
		},
		{
			accessorKey: 'status',
			header: 'Status',
			size: 120,
			cell: ({ row }) => {
				const config = CARTON_STATUS_BADGE[row.original.status];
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
		{
			id: 'actions',
			header: 'Actions',
			size: 56,
			cell: ({ row }) => (
				<Button
					variant='outline'
					size='icon'
					className='shadow-none'
					onClick={(e) => {
						e.stopPropagation();
						options?.onDelete?.(row.original.id);
					}}
				>
					<Trash2 className='h-4 w-4 text-destructive' />
				</Button>
			),
		},
	];
}
