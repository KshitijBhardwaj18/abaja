'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, DocumentTypeType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { DocumentTypeStatusCell } from './DocumentTypeStatusCell';

interface DocumentsTypeColumnsOptions {
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getDocumentsTypeColumns(
	user: AuthContextType,
	options?: DocumentsTypeColumnsOptions
): ColumnDef<DocumentTypeType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.DOCUMENT_TYPES_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.DOCUMENT_TYPES_DELETE.value
	);

	const columns: ColumnDef<DocumentTypeType>[] = [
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
			accessorKey: 'name',
			header: 'Document name',
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.name}</span>
			),
		},
		{
			accessorKey: 'description',
			header: 'Description',
			cell: ({ row }) => row.original.description || '-',
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <DocumentTypeStatusCell documentType={row.original} />,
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
