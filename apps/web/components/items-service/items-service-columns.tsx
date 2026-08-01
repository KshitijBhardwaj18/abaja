'use client';

import { PERMISSIONS } from '@repo/constants/dist';
import type { ItemStatusEnum } from '@repo/enums';
import { ItemTypeEnum } from '@repo/enums';
import type { AuthContextType, ItemType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { StatusPill } from '@/components/shared/status-pill';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { ItemActiveStatusCell } from './ItemActiveStatusCell';
import { ITEM_STATUS_CONFIG } from './item-status-config';

interface ItemsServiceColumnsOptions {
	variant: ItemTypeEnum;
	onView?: (id: string) => void;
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
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ITEMS_DELETE.value
	);

	const columns: ColumnDef<ItemType>[] = [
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
			header: `${label} Code`,
			size: 120,
			cell: ({ row }) => (
				<span className='uppercase font-mono text-xs'>{row.original.code}</span>
			),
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
	];

	if (isItem) {
		columns.push({
			accessorKey: 'hsCode',
			header: 'HS Code',
			size: 120,
			cell: ({ row }) => (
				<span className='font-mono text-xs'>{row.original.hsCode || '-'}</span>
			),
		});
	}

	columns.push({
		id: 'site',
		header: 'Site',
		size: 160,
		cell: ({ row }) => {
			const sites = row.original.itemSites ?? [];
			if (sites.length === 0) return '-';
			const text = sites.map((s) => s.site.name).join(', ');
			return (
				<span className='block max-w-[160px] truncate' title={text}>
					{text}
				</span>
			);
		},
	});

	columns.push({
		id: 'category',
		header: 'Category',
		size: 160,
		cell: ({ row }) => (
			<span
				className='block max-w-[160px] truncate'
				title={row.original.category?.name}
			>
				{row.original.category?.name || '-'}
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
			id: 'status',
			header: () => <div className='text-center'>Status</div>,
			size: 80,
			cell: ({ row }) => (
				<div className='flex justify-center'>
					<ItemActiveStatusCell item={row.original} />
				</div>
			),
		});
	}

	columns.push({
		id: 'approval-status',
		header: 'Approval Status',
		size: 100,
		cell: ({ row }) => {
			const status = ITEM_STATUS_CONFIG[
				row.original.status as ItemStatusEnum
			] ?? {
				label: row.original.status,
				color: 'bg-muted-foreground/40',
				textColor: 'text-muted-foreground',
				bg: 'bg-muted',
				border: 'border-border',
			};
			return (
				<StatusPill
					label={status.label}
					dot={status.color}
					bg={status.bg}
					border={status.border}
				/>
			);
		},
	});

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => (
			<TableActionsMenu
				onView={() => options.onView?.(row.original.id)}
				onEdit={() => options.onEdit?.(row.original.id)}
				canEdit={canUpdate}
				onDelete={() => options.onDelete?.(row.original.id)}
				canDelete={canDelete}
			/>
		),
	});

	return columns;
}
