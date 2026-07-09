'use client';

import type { DocumentRecord } from '@repo/types';
import { formatDate } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { DocumentAttachmentChip } from './DocumentAttachmentChip';

interface DocumentColumnsOptions {
	onEdit: (doc: DocumentRecord) => void;
	onDelete: (doc: DocumentRecord) => void;
}

export function getDocumentColumns(
	options: DocumentColumnsOptions
): ColumnDef<DocumentRecord>[] {
	return [
		{
			accessorKey: 'documentType',
			header: 'Document',
			size: 180,
			cell: ({ row }) =>
				row.original.documentType?.name ?? row.original.documentName ?? '—',
		},
		{
			accessorKey: 'supplier',
			header: 'Supplier',
			size: 160,
			cell: ({ row }) => row.original.supplier?.name ?? '—',
		},
		{
			accessorKey: 'documentNumber',
			header: 'Doc no.',
			size: 140,
			cell: ({ row }) => row.original.documentNumber ?? '—',
		},
		{
			accessorKey: 'issuedAt',
			header: 'Issued',
			size: 120,
			cell: ({ row }) => formatDate(row.original.issuedAt) ?? '—',
		},
		{
			id: 'uploadedBy',
			header: 'Uploaded by',
			size: 120,
			cell: ({ row }) => row.original.uploadedByUser?.name ?? '—',
		},
		{
			id: 'attachments',
			header: 'Attachments',
			size: 200,
			cell: ({ row }) => {
				const { attachments } = row.original;
				if (!attachments.length) return '—';
				return (
					<div className='flex flex-wrap gap-1'>
						{attachments.map((a) => (
							<DocumentAttachmentChip key={a.id} name={a.name} url={a.url} />
						))}
					</div>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options.onEdit(row.original)}
					onDelete={() => options.onDelete(row.original)}
				/>
			),
		},
	];
}
