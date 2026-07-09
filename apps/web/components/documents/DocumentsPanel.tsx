'use client';

import type { DocumentRecord } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useDeleteDocumentMutation,
	useDocumentsQuery,
} from '@/queries/documents.query';
import { AddDocumentModal } from './AddDocumentModal';
import { getDocumentColumns } from './documents-columns';

const PAGE_SIZE = 10;

interface DocumentsPanelProps {
	category: string;
	referenceId: string;
}

export function DocumentsPanel({ category, referenceId }: DocumentsPanelProps) {
	const [page, setPage] = useState(1);
	const [addOpen, setAddOpen] = useState(false);
	const [editDoc, setEditDoc] = useState<DocumentRecord | undefined>();
	const [deleteDoc, setDeleteDoc] = useState<DocumentRecord | undefined>();

	const { data, isLoading } = useDocumentsQuery(
		category,
		referenceId,
		page,
		PAGE_SIZE
	);
	const deleteMutation = useDeleteDocumentMutation(category, referenceId);

	const documents = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const columns = useMemo(
		() =>
			getDocumentColumns({
				onEdit: (doc) => {
					setEditDoc(doc);
					setAddOpen(true);
				},
				onDelete: (doc) => setDeleteDoc(doc),
			}),
		[]
	);

	const handleCloseModal = () => {
		setAddOpen(false);
		setEditDoc(undefined);
	};

	const handleConfirmDelete = () => {
		if (!deleteDoc) return;
		deleteMutation.mutate(deleteDoc.id, {
			onSuccess: () => setDeleteDoc(undefined),
		});
	};

	return (
		<div className='space-y-4'>
			<div className='flex items-center justify-between'>
				<div>
					<h2 className='text-sm font-semibold'>Documents</h2>
					<p className='text-muted-foreground text-xs mt-0.5'>
						Select a document to view or manage it.
					</p>
				</div>
				<Button
					size='sm'
					className='text-white'
					onClick={() => {
						setEditDoc(undefined);
						setAddOpen(true);
					}}
				>
					<Plus className='mr-1.5 size-4' />
					Add
				</Button>
			</div>

			<PaginatedTable
				data={documents}
				columns={columns}
				isLoading={isLoading}
				page={page}
				totalCount={totalCount}
				pageSize={PAGE_SIZE}
				onPageChange={setPage}
				emptyMessage='No documents uploaded yet.'
				stickyLastColumn
			/>

			<AddDocumentModal
				open={addOpen}
				onClose={handleCloseModal}
				category={category}
				referenceId={referenceId}
				document={editDoc}
			/>

			<ConfirmDialog
				open={!!deleteDoc}
				onOpenChange={(o) => !o && setDeleteDoc(undefined)}
				title='Delete document'
				description='Are you sure you want to delete this document? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
