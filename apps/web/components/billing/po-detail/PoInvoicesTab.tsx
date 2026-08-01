'use client';

import { Button } from '@repo/ui/components/button';
import { Download, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { PaginatedTable } from '@/components/paginated-table';
import { PoPreviewDialog } from '@/components/requests/view-requisition/po/PoPreviewDialog';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCloseInvoiceAccountsMutation,
	useCloseInvoiceHandlerMutation,
	useDeleteInvoiceMutation,
	useInvoicesQuery,
	useReopenInvoiceMutation,
} from '@/queries';
import { getPoInvoicesColumns } from './po-invoices-columns';

interface PoInvoicesTabProps {
	purchaseOrderId: string;
}

export function PoInvoicesTab({ purchaseOrderId }: PoInvoicesTabProps) {
	const router = useRouter();
	const user = useAuth();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [deleteId, setDeleteId] = useState<string | null>(null);
	const [previewPoId, setPreviewPoId] = useState<string | null>(null);

	const { data, isLoading } = useInvoicesQuery({
		purchaseOrderId,
		page,
		limit: pageSize,
	});
	const deleteMutation = useDeleteInvoiceMutation();
	const closeHandlerMutation = useCloseInvoiceHandlerMutation();
	const closeAccountsMutation = useCloseInvoiceAccountsMutation();
	const reopenMutation = useReopenInvoiceMutation();

	const invoices = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const columns = useMemo(
		() =>
			getPoInvoicesColumns({
				onViewPo: () => setPreviewPoId(purchaseOrderId),
				onEdit: (id) => router.push(`/billing/edit/${id}`),
				onDelete: (id) => setDeleteId(id),
				onCloseHandler: (id) => closeHandlerMutation.mutate(id),
				onCloseAccounts: (id) => closeAccountsMutation.mutate(id),
				onReopen: (id) => reopenMutation.mutate(id),
				userPermissions: user.permissions,
			}),
		[
			router,
			purchaseOrderId,
			user.permissions,
			closeHandlerMutation,
			closeAccountsMutation,
			reopenMutation,
		]
	);

	const handleConfirmDelete = () => {
		if (deleteId) {
			deleteMutation.mutate(deleteId, { onSettled: () => setDeleteId(null) });
		}
	};

	return (
		<div className='space-y-3'>
			<div className='flex items-center justify-end gap-2'>
				<LoadingButton
					variant='outline'
					isLoading={false}
					disabled={false}
					onClick={() => {}}
				>
					<Download className='size-4 mr-1.5' />
					Export CSV
				</LoadingButton>
				<Button
					className='text-white'
					onClick={() => router.push(`/billing/new?poId=${purchaseOrderId}`)}
				>
					<Plus className='size-4 mr-1.5' />
					Add supplier invoice
				</Button>
			</div>

			<PaginatedTable
				data={invoices}
				columns={columns}
				isLoading={isLoading}
				page={page}
				totalCount={totalCount}
				pageSize={pageSize}
				onPageChange={setPage}
				onPageSizeChange={setPageSize}
				emptyMessage='No supplier invoices for this PO yet.'
				stickyColumnCount={2}
				getRowId={(row) => row.id}
			/>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete invoice'
				description='Are you sure you want to delete this supplier invoice? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>

			<PoPreviewDialog
				poId={previewPoId}
				onClose={() => setPreviewPoId(null)}
			/>
		</div>
	);
}
