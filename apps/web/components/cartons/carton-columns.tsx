'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, CartonType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { CartonStatusCell } from './CartonStatusCell';

interface CartonColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getCartonColumns(
	user: AuthContextType,
	options?: CartonColumnsOptions
): ColumnDef<CartonType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CARTONS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.CARTONS_DELETE.value
	);

	const columns: ColumnDef<CartonType>[] = [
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
			accessorKey: 'name',
			header: 'Carton',
			size: 220,
			cell: ({ row }) => (
				<span className='line-clamp-1'>{row.original.name ?? '-'}</span>
			),
		},
		{
			accessorKey: 'boxType',
			header: 'Box type',
			size: 130,
			cell: ({ row }) => row.original.boxType ?? '-',
		},
		{
			accessorKey: 'fluteType',
			header: 'Flute',
			size: 80,
			cell: ({ row }) => row.original.fluteType ?? '-',
		},
		{
			accessorKey: 'plyCount',
			header: 'Ply',
			size: 70,
			cell: ({ row }) =>
				row.original.plyCount != null ? row.original.plyCount : '-',
		},
		{
			id: 'dimensions',
			header: 'Dimensions',
			size: 160,
			cell: ({ row }) => {
				const { lengthMm, widthMm, heightMm } = row.original;
				if (!lengthMm && !widthMm && !heightMm) return '-';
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
	];

	if (canUpdate) {
		columns.push({
			accessorKey: 'isActive',
			header: 'Status',
			size: 120,
			cell: ({ row }) => (
				<CartonStatusCell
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
