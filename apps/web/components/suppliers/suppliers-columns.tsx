'use client';

import {
	COUNTRIES,
	PERMISSIONS,
	SUPPLIER_ONBOARDING_STATUS_META,
	SUPPLIER_TYPE_OPTIONS,
} from '@repo/constants';
import type {
	AuthContextType,
	OnboardingStatus,
	SupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { Progress } from '@repo/ui/components/progress';
import { cn } from '@repo/ui/lib/utils';
import { formatDate, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Loader2, MoreVertical, Power, PowerOff } from 'lucide-react';

const COUNTRY_NAME = new Map<string, string>(
	COUNTRIES.map((c) => [c.code, c.name])
);
const TYPE_LABEL = new Map<string, string>(
	SUPPLIER_TYPE_OPTIONS.map((t) => [t.value, t.label])
);

interface SuppliersColumnsOptions {
	onView?: (id: string) => void;
	onToggleStatus?: (supplier: SupplierType) => void;
	togglingId?: string | null;
}

export function getSuppliersColumns(
	user: AuthContextType,
	options?: SuppliersColumnsOptions
): ColumnDef<SupplierType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.SUPPLIERS_UPDATE.value
	);

	const columns: ColumnDef<SupplierType>[] = [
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
			accessorKey: 'code',
			header: 'Code',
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
				if (types.length === 0) return '-';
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
				if (!code) return '-';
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
					{formatDate(row.original.createdAt) ?? '-'}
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
	];

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => {
			const supplier = row.original;
			const isActive = supplier.status === 'ACTIVE';
			const isToggling = options?.togglingId === supplier.id;
			return (
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							variant='ghost'
							size='icon'
							className='size-8'
							disabled={isToggling}
						>
							{isToggling ? (
								<Loader2 className='size-4 animate-spin' />
							) : (
								<MoreVertical className='size-4' />
							)}
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align='end'>
						{/* <DropdownMenuItem onClick={() => options?.onView?.(supplier.id)}>
							<Eye className='mr-2 size-4' />
							View
						</DropdownMenuItem> */}
						{canUpdate && (
							<DropdownMenuItem
								onClick={() => options?.onToggleStatus?.(supplier)}
								className={
									isActive ? 'text-destructive focus:text-destructive' : ''
								}
							>
								{isActive ? (
									<>
										<PowerOff className='mr-2 size-4 text-destructive' />
										Deactivate
									</>
								) : (
									<>
										<Power className='mr-2 size-4' />
										Activate
									</>
								)}
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	});

	return columns;
}
