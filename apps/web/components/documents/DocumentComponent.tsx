'use client';

import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useDeleteDocumentMutation,
	useDocumentsQuery,
	useExportDocuments,
} from '@/queries';
import { DocumentsFilters } from './documents-filters';
import { DocumentsMetrics } from './documents-metrics';
import { DocumentsTable } from './documents-table';
import { UploadDocumentsDialog } from './UploadDocumentsDialog';

const PAGE_SIZE = 10;

export function DocumentComponent() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const [showUpload, setShowUpload] = useState(false);

	const [debouncedSearch] = useDebounce(search, 400);
	const querySearch = debouncedSearch.trim() || undefined;

	const { data, isLoading } = useDocumentsQuery({
		page,
		limit: PAGE_SIZE,
		search: querySearch,
	});

	const deleteMutation = useDeleteDocumentMutation();
	const exportMutation = useExportDocuments();

	const items = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
	const hasSelection = selectedIds.length > 0;

	const handleRowSelectionChange = (
		updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState)
	) => {
		const next =
			typeof updater === 'function' ? updater(rowSelection) : updater;
		setRowSelection(next);
	};

	const handleExport = () => {
		exportMutation.mutate({ ids: selectedIds });
	};

	const handleConfirmDelete = () => {
		if (deleteId) {
			deleteMutation.mutate(deleteId, {
				onSettled: () => setDeleteId(null),
			});
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Documents']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Documents'
					description='Document type/name catalogue for procurement workflows.'
					actions={
						<>
							<Button variant='outline' onClick={() => setShowUpload(true)}>
								<Upload className='size-4 mr-1.5' />
								Import
							</Button>
							<LoadingButton
								variant='outline'
								isLoading={exportMutation.isPending}
								disabled={!hasSelection || exportMutation.isPending}
								onClick={handleExport}
							>
								{!exportMutation.isPending && (
									<Download className='size-4 mr-1.5' />
								)}
								{hasSelection ? `Export (${selectedIds.length})` : 'Export'}
							</LoadingButton>
							<Button
								onClick={() => router.push('/master-data/documents/new')}
								className='text-white'
							>
								<Plus className='size-4 mr-1.5' />
								Add Document
							</Button>
						</>
					}
				/>

				<DocumentsMetrics />

				<div className='space-y-3'>
					<DocumentsFilters
						search={search}
						onSearchChange={(v) => {
							setSearch(v);
							setPage(1);
						}}
					/>

					<DocumentsTable
						data={items}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={PAGE_SIZE}
						onPageChange={setPage}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
					/>
				</div>
			</div>

			<UploadDocumentsDialog
				open={showUpload}
				onClose={() => setShowUpload(false)}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete document type'
				description='Are you sure you want to delete this document type? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}
