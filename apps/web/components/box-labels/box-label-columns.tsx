'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, BoxLabelType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { BoxLabelStatusCell } from './BoxLabelStatusCell';

interface BoxLabelColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getBoxLabelColumns(
	user: AuthContextType,
	options?: BoxLabelColumnsOptions
): ColumnDef<BoxLabelType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.BOX_LABELS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.BOX_LABELS_DELETE.value
	);

	const columns: ColumnDef<BoxLabelType>[] = [
		{
			id: 'select',
			size: 30,
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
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
			accessorKey: 'refNumber',
			header: 'Ref Number',
			size: 140,
			cell: ({ row }) => row.original.refNumber,
		},
		{
			accessorKey: 'description',
			header: 'Description',
			size: 240,
			cell: ({ row }) => (
				<span className='line-clamp-1'>{row.original.description}</span>
			),
		},
		{
			id: 'dimensions',
			header: 'Size (L×B×H)',
			size: 140,
			cell: ({ row }) => {
				const { sizeL, sizeB, sizeH } = row.original;
				if (!sizeL && !sizeB && !sizeH) return '—';
				return (
					<span className='tabular-nums text-sm'>
						{sizeL ?? '?'}×{sizeB ?? '?'}×{sizeH ?? '?'}
					</span>
				);
			},
		},
		{
			accessorKey: 'colour',
			header: 'Colour',
			size: 100,
			cell: ({ row }) => row.original.colour ?? '—',
		},
		{
			accessorKey: 'board',
			header: 'Board',
			size: 100,
			cell: ({ row }) => row.original.board ?? '—',
		},
	];

	if (canUpdate) {
		columns.push({
			accessorKey: 'isActive',
			header: 'Status',
			size: 120,
			cell: ({ row }) => (
				<BoxLabelStatusCell
					id={row.original.id}
					isActive={row.original.isActive}
				/>
			),
		});
	}

	if (canUpdate || canDelete) {
		columns.push({
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options?.onEdit?.(row.original.id)}
					canEdit={canUpdate}
					onDelete={() => options?.onDelete?.(row.original.id)}
					canDelete={canDelete}
				/>
			),
		});
	}

	return columns;
}
