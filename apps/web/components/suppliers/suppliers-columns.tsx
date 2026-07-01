'use client';

import {
	COUNTRIES,
	SUPPLIER_ONBOARDING_STATUS_META,
	SUPPLIER_TYPE_OPTIONS,
} from '@repo/constants';
import type { OnboardingStatus, SupplierType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import { Progress } from '@repo/ui/components/progress';
import { cn } from '@repo/ui/lib/utils';
import { formatDate } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Loader2, Power, PowerOff } from 'lucide-react';

const COUNTRY_NAME = new Map<string, string>(
	COUNTRIES.map((c) => [c.code, c.name])
);
const TYPE_LABEL = new Map<string, string>(
	SUPPLIER_TYPE_OPTIONS.map((t) => [t.value, t.label])
);

interface SuppliersColumnsOptions {
	onToggleStatus?: (supplier: SupplierType) => void;
	togglingId?: string | null;
}

export function getSuppliersColumns(
	options?: SuppliersColumnsOptions
): ColumnDef<SupplierType>[] {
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
			header: 'Number',
			size: 130,
			cell: ({ row }) => (
				<span className='font-medium uppercase'>{row.original.code}</span>
			),
		},
		{
			accessorKey: 'name',
			header: 'Supplier',
			size: 200,
			cell: ({ row }) => (
				<span
					className='block max-w-[200px] truncate font-medium'
					title={row.original.name}
				>
					{row.original.name}
				</span>
			),
		},
		{
			id: 'types',
			header: 'Type',
			size: 160,
			cell: ({ row }) => {
				const types = row.original.types ?? [];
				if (types.length === 0) return '—';
				const text = types.map((t) => TYPE_LABEL.get(t) ?? t).join(', ');
				return (
					<span className='block max-w-[160px] truncate' title={text}>
						{text}
					</span>
				);
			},
		},
		{
			accessorKey: 'country',
			header: 'Country',
			size: 130,
			cell: ({ row }) => {
				const code = row.original.country;
				if (!code) return '—';
				return COUNTRY_NAME.get(code) ?? code;
			},
		},
		{
			accessorKey: 'completionPercent',
			header: 'Completion',
			size: 140,
			cell: ({ row }) => {
				const pct = row.original.completionPercent ?? 0;
				return (
					<div className='flex items-center gap-2'>
						<Progress
							value={pct}
							className={cn(
								'h-1.5 w-20',
								pct >= 100 && '*:data-[slot=progress-indicator]:bg-emerald-500'
							)}
						/>
						<span className='text-muted-foreground text-xs tabular-nums'>
							{pct}%
						</span>
					</div>
				);
			},
		},
		{
			accessorKey: 'createdAt',
			header: 'Created',
			size: 120,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>
					{formatDate(row.original.createdAt) ?? '—'}
				</span>
			),
		},
		{
			accessorKey: 'onboardingStatus',
			header: 'Status',
			size: 160,
			cell: ({ row }) => {
				const status = row.original.onboardingStatus as OnboardingStatus;
				const meta = SUPPLIER_ONBOARDING_STATUS_META[status];
				return (
					<span className='flex items-center gap-2'>
						<span className={cn('size-2 rounded-full', meta.dot)} />
						<span>{meta.label}</span>
					</span>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 56,
			cell: ({ row }) => {
				const supplier = row.original;
				const isActive = supplier.status === 'ACTIVE';
				const isToggling = options?.togglingId === supplier.id;
				return (
					<Button
						variant='outline'
						size='icon'
						className='shadow-none'
						disabled={isToggling}
						onClick={() => options?.onToggleStatus?.(supplier)}
					>
						{isToggling ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : isActive ? (
							<PowerOff className='h-4 w-4 text-destructive' />
						) : (
							<Power className='h-4 w-4 text-primary' />
						)}
					</Button>
				);
			},
		},
	];
}
