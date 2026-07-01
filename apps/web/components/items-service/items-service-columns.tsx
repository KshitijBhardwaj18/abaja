'use client';

import { PERMISSIONS } from '@repo/constants/dist';
import type { ItemStatusEnum } from '@repo/enums';
import { ItemTypeEnum } from '@repo/enums';
import type { AuthContextType, ItemType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Trash2 } from 'lucide-react';
import RoleWrapper from '../RoleWrapper';
import { ItemActiveStatusCell } from './ItemActiveStatusCell';
import { ITEM_STATUS_CONFIG } from './item-status-config';

interface ItemsServiceColumnsOptions {
	variant: ItemTypeEnum;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getItemsServiceColumns(
	user: AuthContextType,
	options: ItemsServiceColumnsOptions
): ColumnDef<ItemType>[] {
	const isItem = options.variant === ItemTypeEnum.ITEM;
	const label = isItem ? 'Item' : 'Service';
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ITEMS_UPDATE.value
	);

	const columns: ColumnDef<ItemType>[] = [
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
			accessorKey: 'name',
			header: label,
			size: 220,
			cell: ({ row }) => (
				<span className='font-medium block truncate' title={row.original.name}>
					{row.original.name}
				</span>
			),
		},
		{
			accessorKey: 'code',
			header: `${label} Code`,
			size: 120,
			cell: ({ row }) => (
				<span className='uppercase font-mono text-xs'>{row.original.code}</span>
			),
		},
	];

	if (isItem) {
		columns.push(
			{
				accessorKey: 'hsCode',
				header: 'HS Code',
				size: 120,
				cell: ({ row }) => (
					<span className='font-mono text-xs'>
						{row.original.hsCode || '—'}
					</span>
				),
			},
			{
				id: 'site',
				header: 'Site',
				size: 160,
				cell: ({ row }) => {
					const sites = row.original.itemSites ?? [];
					if (sites.length === 0) return '—';
					const text = sites.map((s) => s.site.name).join(', ');
					return (
						<span className='block max-w-[160px] truncate' title={text}>
							{text}
						</span>
					);
				},
			}
		);
	}

	columns.push({
		id: 'category',
		header: 'Category',
		size: 160,
		cell: ({ row }) => (
			<span
				className='block max-w-[160px] truncate'
				title={row.original.category?.name}
			>
				{row.original.category?.name || '—'}
			</span>
		),
	});

	if (isItem) {
		columns.push({
			accessorKey: 'uom',
			header: 'Uom',
			size: 60,
			cell: ({ row }) => (
				<span className='uppercase text-xs'>{row.original.uom}</span>
			),
		});
	}

	if (canUpdate) {
		columns.push({
			id: 'active',
			header: 'Active',
			size: 80,
			cell: ({ row }) => <ItemActiveStatusCell item={row.original} />,
		});
	}

	columns.push(
		{
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => {
				const status = ITEM_STATUS_CONFIG[
					row.original.status as ItemStatusEnum
				] ?? {
					label: row.original.status,
					color: 'bg-muted-foreground/40',
				};
				return (
					<div className='flex items-center gap-1.5'>
						<span
							className={`inline-block size-2 rounded-full ${status.color}`}
						/>
						<span>{status.label}</span>
					</div>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 100,
			cell: ({ row }) => (
				<div className='flex items-center gap-1'>
					<RoleWrapper permissions={[PERMISSIONS.ITEMS_UPDATE.value]}>
						<Button
							variant='outline'
							size='icon'
							className='shadow-none'
							onClick={() => options.onEdit?.(row.original.id)}
						>
							<Pencil className='h-4 w-4 text-primary' />
						</Button>
					</RoleWrapper>
					<RoleWrapper permissions={[PERMISSIONS.ITEMS_DELETE.value]}>
						<Button
							variant='outline'
							size='icon'
							className='shadow-none'
							onClick={() => options.onDelete?.(row.original.id)}
						>
							<Trash2 className='h-4 w-4 text-destructive' />
						</Button>
					</RoleWrapper>
				</div>
			),
		}
	);

	return columns;
}
