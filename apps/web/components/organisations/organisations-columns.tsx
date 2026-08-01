'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, OrganisationType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { OrgStatusCell } from './OrgStatusCell';

interface OrganisationsColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getOrganisationsColumns(
	user: AuthContextType,
	options?: OrganisationsColumnsOptions
): ColumnDef<OrganisationType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_DELETE.value
	);

	const columns: ColumnDef<OrganisationType>[] = [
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
			size: 80,
			cell: ({ row }) => <span className='uppercase'>{row.original.code}</span>,
		},
		{
			accessorKey: 'name',
			header: 'Organisation',
			size: 200,
			cell: ({ row }) => (
				<span
					className='font-medium block max-w-[200px] truncate'
					title={row.original.name}
				>
					{row.original.name}
				</span>
			),
		},
		{
			accessorKey: 'isoFormNumber',
			header: 'ISO Form',
			size: 100,
			cell: ({ row }) => row.original.isoFormNumber || '-',
		},
		{
			accessorKey: 'address',
			header: 'Address',
			size: 180,
			cell: ({ row }) => (
				<span
					className='block max-w-[180px] truncate'
					title={row.original.address || undefined}
				>
					{row.original.address || '-'}
				</span>
			),
		},
		{
			id: 'fmApproval',
			header: 'FM Approval',
			size: 100,
			cell: ({ row }) => {
				const required = row.original.isFMApprovalRequired;
				return (
					<div className='flex items-center gap-1.5'>
						<span
							className={`inline-block size-2 rounded-full ${required ? 'bg-amber-500' : 'bg-muted-foreground/40'}`}
						/>
						<span>{required ? 'Required' : '-'}</span>
					</div>
				);
			},
		},
		{
			id: 'categories',
			header: 'Categories',
			size: 180,
			cell: ({ row }) => {
				const cats = row.original.categories ?? [];
				if (cats.length === 0) return '-';
				const text = cats.map((c) => c.category.name).join(', ');
				return (
					<span className='block max-w-[180px] truncate' title={text}>
						{text}
					</span>
				);
			},
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => (
				<OrgStatusCell id={row.original.id} isActive={row.original.isActive} />
			),
		});
	}

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => (
			<TableActionsMenu
				onView={() => options?.onView?.(row.original.id)}
				onEdit={() => options?.onEdit?.(row.original.id)}
				canEdit={canUpdate}
				onDelete={() => options?.onDelete?.(row.original.id)}
				canDelete={canDelete}
			/>
		),
	});

	return columns;
}
