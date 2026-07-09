'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, PayTermType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { PayTermStatusCell } from './PayTermStatusCell';

interface PayTermsColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getPayTermsColumns(
	user: AuthContextType,
	options?: PayTermsColumnsOptions
): ColumnDef<PayTermType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.PAY_TERMS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.PAY_TERMS_DELETE.value
	);

	const columns: ColumnDef<PayTermType>[] = [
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
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <PayTermStatusCell payTerm={row.original} />,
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
