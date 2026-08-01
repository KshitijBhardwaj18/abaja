'use client';

import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Bell, Plus, Send } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import {
	useFreightRfqDetailQuery,
	useRemoveForwarderMutation,
	useSendFreightRfqMutation,
	useSendReminderMutation,
} from '@/queries';
import { AddForwarderModal } from './AddForwarderModal';
import { getForwarderResponseColumns } from './forwarder-response-columns';
import { getSourcingMatrixColumns } from './sourcing-matrix-columns';

interface ShipmentSourcingTabProps {
	shipmentId: string;
}

export function ShipmentSourcingTab({ shipmentId }: ShipmentSourcingTabProps) {
	const {
		data: rfqDetail,
		isLoading,
		isError,
	} = useFreightRfqDetailQuery(shipmentId);

	const [addForwarderOpen, setAddForwarderOpen] = useState(false);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const removeForwarderMutation = useRemoveForwarderMutation(shipmentId);
	const sendRfqMutation = useSendFreightRfqMutation(shipmentId);
	const sendReminderMutation = useSendReminderMutation(shipmentId);

	const suppliers = rfqDetail?.freightRequestSuppliers ?? [];
	const cargoItems = rfqDetail?.cargoItems ?? [];
	const awardedSupplierId = rfqDetail?.awardedSupplierId ?? null;

	const draftSuppliers = useMemo(
		() => suppliers.filter((s) => s.selectionStatus === 'DRAFT'),
		[suppliers]
	);

	const invitedSuppliers = useMemo(
		() => suppliers.filter((s) => s.selectionStatus !== 'DRAFT'),
		[suppliers]
	);

	const [forwarderPendingRemoval, setForwarderPendingRemoval] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const handleRemoveForwarder = useCallback(
		(freightRequestSupplierId: string) => {
			const forwarder = suppliers.find(
				(s) => s.id === freightRequestSupplierId
			);
			if (!forwarder) return;
			setForwarderPendingRemoval({
				id: freightRequestSupplierId,
				name: forwarder.supplier.name,
			});
		},
		[suppliers]
	);

	const confirmRemoveForwarder = () => {
		if (!forwarderPendingRemoval) return;
		removeForwarderMutation.mutate(forwarderPendingRemoval.id, {
			onSuccess: () => setForwarderPendingRemoval(null),
		});
	};

	const handleSendRfq = useCallback(() => {
		const ids = draftSuppliers.map((s) => s.supplier.id);
		if (ids.length === 0) return;
		sendRfqMutation.mutate(ids);
	}, [draftSuppliers, sendRfqMutation]);

	const sourcingMatrixColumns = useMemo(
		() => getSourcingMatrixColumns(suppliers, handleRemoveForwarder),
		[suppliers, handleRemoveForwarder]
	);

	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

	const handleSendReminder = useCallback(() => {
		if (selectedIds.length === 0) return;
		sendReminderMutation.mutate(selectedIds, {
			onSuccess: () => setRowSelection({}),
		});
	}, [selectedIds, sendReminderMutation]);

	const handleRowSelectionChange = useCallback(
		(
			updater:
				| RowSelectionState
				| ((old: RowSelectionState) => RowSelectionState)
		) => {
			const next =
				typeof updater === 'function' ? updater(rowSelection) : updater;
			setRowSelection(next);
		},
		[rowSelection]
	);

	const responseColumns = useMemo(
		() => getForwarderResponseColumns(awardedSupplierId),
		[awardedSupplierId]
	);

	if (isLoading) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	if (isError) {
		return (
			<div className='flex items-center justify-center py-20 text-sm text-destructive'>
				Failed to load sourcing data. Please refresh and try again.
			</div>
		);
	}

	if (!rfqDetail || suppliers.length === 0) {
		return (
			<div className='pt-4 space-y-4'>
				<div className='rounded-lg border border-border p-5 space-y-4'>
					<div className='flex items-start justify-between'>
						<div>
							<h2 className='text-sm font-semibold'>Sourcing matrix</h2>
							<p className='text-xs text-muted-foreground mt-0.5'>
								Add forwarders from the carrier master to build the sourcing
								list.
							</p>
						</div>
						<Button
							variant='outline'
							size='sm'
							className='gap-1.5 shrink-0'
							onClick={() => setAddForwarderOpen(true)}
						>
							<Plus className='size-3.5' />
							Add forwarder
						</Button>
					</div>

					<LockedPlaceholder
						title='No forwarders in the sourcing list'
						description='Pick forwarders from the carrier master to start sourcing.'
					>
						<Button
							size='sm'
							className='mt-4 gap-1.5'
							onClick={() => setAddForwarderOpen(true)}
						>
							<Plus className='size-3.5' />
							Add forwarder
						</Button>
					</LockedPlaceholder>
				</div>

				{rfqDetail && (
					<AddForwarderModal
						open={addForwarderOpen}
						onClose={() => setAddForwarderOpen(false)}
						freightRequestId={shipmentId}
						existingSuppliers={suppliers}
					/>
				)}
			</div>
		);
	}

	return (
		<>
			<div className='space-y-4 mt-2'>
				<PaginatedTable
					data={cargoItems}
					columns={sourcingMatrixColumns}
					isLoading={false}
					page={1}
					totalCount={cargoItems.length}
					pageSize={cargoItems.length || 10}
					onPageChange={() => {}}
					emptyMessage='No cargo items.'
					stickyLastColumn={false}
					hidePagination
					toolbar={
						<div className='px-4 py-3 border-b border-border/60 flex items-start justify-between gap-3'>
							<div>
								<h2 className='text-sm font-semibold'>Sourcing matrix</h2>
								<p className='text-xs text-muted-foreground mt-0.5'>
									Each forwarder is invited to quote the whole shipment. Add or
									remove forwarders, then send.
								</p>
							</div>
							<div className='flex items-center gap-2 shrink-0'>
								{
									<Button
										variant='outline'
										size='sm'
										className='gap-1.5'
										onClick={() => setAddForwarderOpen(true)}
									>
										<Plus className='size-3.5' />
										Add forwarder
									</Button>
								}
								{draftSuppliers.length > 0 && (
									<LoadingButton
										size='sm'
										className='gap-1.5'
										onClick={handleSendRfq}
										isLoading={sendRfqMutation.isPending}
									>
										{!sendRfqMutation.isPending && (
											<Send className='size-3.5' />
										)}
										Send RFQ to {draftSuppliers.length} forwarder
										{draftSuppliers.length > 1 ? 's' : ''}
									</LoadingButton>
								)}
							</div>
						</div>
					}
				/>
				{invitedSuppliers.length > 0 && (
					<PaginatedTable
						data={invitedSuppliers}
						columns={responseColumns}
						isLoading={false}
						page={1}
						totalCount={invitedSuppliers.length}
						pageSize={invitedSuppliers.length || 10}
						onPageChange={() => {}}
						emptyMessage='No forwarders invited yet.'
						hidePagination
						rowSelection={rowSelection}
						onRowSelectionChange={handleRowSelectionChange}
						getRowId={(row) => row.id}
						toolbar={
							<div className='px-4 py-3 border-b border-border/60 flex items-center justify-between'>
								<h2 className='text-sm font-semibold'>
									Forwarder response status
								</h2>
								<LoadingButton
									variant='outline'
									size='sm'
									onClick={handleSendReminder}
									isLoading={sendReminderMutation.isPending}
									disabled={
										selectedIds.length === 0 || sendReminderMutation.isPending
									}
								>
									{!sendReminderMutation.isPending && (
										<Bell className='size-3.5 mr-1.5' />
									)}
									Send Reminder
								</LoadingButton>
							</div>
						}
					/>
				)}
			</div>

			<AddForwarderModal
				open={addForwarderOpen}
				onClose={() => setAddForwarderOpen(false)}
				freightRequestId={shipmentId}
				existingSuppliers={suppliers}
			/>

			<ConfirmDialog
				open={!!forwarderPendingRemoval}
				onOpenChange={(open) => !open && setForwarderPendingRemoval(null)}
				title='Remove forwarder?'
				description={`${forwarderPendingRemoval?.name ?? 'This forwarder'} will be removed from sourcing for this shipment. You can add them back later from "Add forwarder".`}
				confirmLabel='Remove'
				confirmVariant='destructive'
				isPending={removeForwarderMutation.isPending}
				onConfirm={confirmRemoveForwarder}
			/>
		</>
	);
}
