'use client';

import { AwardedStatusEnum } from '@repo/enums';
import type { RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import type { RowSelectionState } from '@tanstack/react-table';
import { Bell, Plus, Send } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { DatePicker } from '@/components/general/DatePicker';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCreateRfqMutation,
	useRemoveDraftSupplierMutation,
	useRfqByRequisitionQuery,
	useSendRemindersMutation,
	useSendToSuppliersMutation,
	useUpdateRfqDueDateMutation,
} from '@/queries';
import { AddSupplierModal } from './AddSupplierModal';
import {
	getSourcingMatrixCellClassName,
	getSourcingMatrixColumns,
} from './sourcing-matrix-columns';
import {
	buildSupplierResponseRows,
	getSupplierResponseColumns,
	isSupplierRowReminderable,
} from './supplier-response-columns';

interface SourcingRfqComponentProps {
	requisition: RequisitionType;
}

export function SourcingRfqComponent({
	requisition,
}: SourcingRfqComponentProps) {
	const currentUser = useAuth();
	const isAssignedHandler =
		!!currentUser?.id &&
		(currentUser.id === requisition.procurementHandler?.id ||
			currentUser.id === requisition.purchaseHead?.id ||
			requisition.lines.some((l) => l.handler?.id === currentUser.id));

	// Cancellation freezes this tab into read-only history instead of wiping
	// it - whatever sourcing progress existed at the moment of cancellation
	// (RFQ sent, quotes received, etc.) stays visible, just not actionable.
	const isCancelled = requisition.status === 'CANCELLED';
	const isEditable =
		!isCancelled &&
		(requisition.status === 'SOURCING' || requisition.status === 'COMPARISON');
	const isReadOnly = !isAssignedHandler || !isEditable;

	// Fetch RFQ data whenever this stage is (or was) reachable - including
	// CANCELLED, so a cancelled requisition can still show whatever sourcing
	// history it had instead of just a locked placeholder.
	const shouldFetchRfq = isEditable || isCancelled;

	const {
		data: rfq,
		isLoading: isRfqLoading,
		isError: isRfqError,
	} = useRfqByRequisitionQuery(requisition.id, shouldFetchRfq);

	const [addSupplierOpen, setAddSupplierOpen] = useState(false);

	// Map<lineItemId, Set<supplierId>> - tracks selection per line × supplier
	const [selectedAssignments, setSelectedAssignments] = useState<
		Map<string, Set<string>>
	>(new Map());
	const updateDueDateMutation = useUpdateRfqDueDateMutation(requisition.id);
	const sendToSuppliersMutation = useSendToSuppliersMutation(requisition.id);
	const sendRemindersMutation = useSendRemindersMutation(requisition.id);
	const removeDraftSupplierMutation = useRemoveDraftSupplierMutation(
		requisition.id,
		rfq?.id ?? ''
	);
	const [reminderSelection, setReminderSelection] = useState<RowSelectionState>(
		{}
	);

	// Sourcing matrix candidates: a supplier's overall status (e.g. already
	// RESPONDED because of a *different* item on this RFQ, possibly one
	// that's since been cancelled) shouldn't block them from being ticked
	// for a *new* item they haven't been sent yet - getSourcingMatrixColumns
	// decides sent-vs-selectable per (item, supplier) cell, not from this
	// whole-RFQ-scoped status. Backend already excludes DECLINED/LOCKED.
	const matrixSuppliers = rfq?.rfqSuppliers ?? [];

	// Sort rfq.lineItems to match requisition.lines order (Request tab order).
	const lineItems = useMemo(() => {
		const items = rfq?.lineItems ?? [];
		if (!items.length) return items;
		const reqLineOrder = new Map(requisition.lines.map((l, i) => [l.id, i]));
		return [...items].sort(
			(a, b) =>
				(reqLineOrder.get(a.itemId) ?? 999) -
				(reqLineOrder.get(b.itemId) ?? 999)
		);
	}, [rfq?.lineItems, requisition.lines]);

	// One row per (supplier, item) pair, scoped to items this viewer can see -
	// a supplier sent only on a different handler's item must not show up
	// here. Cancelled items ARE included (unlike before) so that item's row
	// shows a "Cancelled" status instead of disappearing or showing a stale
	// "Awarded"/"Invited" label. Drives the "Supplier responses" table and
	// the overall Draft/Sent badge.
	const supplierResponseRows = useMemo(() => {
		const visibleLineItemsById = new Map(lineItems.map((l) => [l.id, l]));
		return buildSupplierResponseRows(
			(rfq?.rfqSuppliers ?? []).filter(
				(s) =>
					s.selectionStatus === 'INVITED' ||
					s.selectionStatus === 'QUOTE_DRAFTED' ||
					s.selectionStatus === 'RESPONDED'
			),
			visibleLineItemsById
		);
	}, [rfq?.rfqSuppliers, lineItems]);

	const handleToggleSupplier = useCallback(
		(lineItemId: string, supplierId: string) => {
			setSelectedAssignments((prev) => {
				const next = new Map(prev);
				const lineSet = new Set(next.get(lineItemId) ?? []);
				if (lineSet.has(supplierId)) lineSet.delete(supplierId);
				else lineSet.add(supplierId);
				next.set(lineItemId, lineSet);
				return next;
			});
		},
		[]
	);

	const handleToggleAll = useCallback(
		(lineItemIds: string[], supplierId: string, allSelected: boolean) => {
			setSelectedAssignments((prev) => {
				const next = new Map(prev);
				for (const lineItemId of lineItemIds) {
					const lineSet = new Set(next.get(lineItemId) ?? []);
					if (allSelected) lineSet.delete(supplierId);
					else lineSet.add(supplierId);
					next.set(lineItemId, lineSet);
				}
				return next;
			});
		},
		[]
	);

	const totalSelectionCount = [...selectedAssignments.values()].reduce(
		(sum, set) => sum + set.size,
		0
	);
	const uniqueSupplierCount = new Set(
		[...selectedAssignments.values()].flatMap((set) => [...set])
	).size;

	const awardedLineItemIds = useMemo(
		() =>
			new Set(
				lineItems
					.filter((l) => l.awardedStatus === AwardedStatusEnum.APPROVED)
					.map((l) => l.id)
			),
		[lineItems]
	);
	const allItemsAwarded =
		lineItems.length > 0 && awardedLineItemIds.size === lineItems.length;

	function handleSendToSuppliers() {
		if (!rfq || totalSelectionCount === 0) return;
		const assignments: { lineItemId: string; supplierId: string }[] = [];
		for (const [lineItemId, supplierIds] of selectedAssignments) {
			for (const supplierId of supplierIds) {
				assignments.push({ lineItemId, supplierId });
			}
		}
		sendToSuppliersMutation.mutate(
			{ rfqId: rfq.id, data: { assignments } },
			{ onSuccess: () => setSelectedAssignments(new Map()) }
		);
	}

	const [supplierPendingRemoval, setSupplierPendingRemoval] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const handleRemoveSupplier = useCallback(
		(rfqSupplierId: string) => {
			const supplier = matrixSuppliers.find((s) => s.id === rfqSupplierId);
			if (!supplier) return;
			setSupplierPendingRemoval({
				id: rfqSupplierId,
				name: supplier.supplier.name,
			});
		},
		[matrixSuppliers]
	);

	const confirmRemoveSupplier = () => {
		if (!supplierPendingRemoval) return;
		removeDraftSupplierMutation.mutate(supplierPendingRemoval.id, {
			onSuccess: () => setSupplierPendingRemoval(null),
		});
	};

	const sourcingMatrixColumns = useMemo(
		() =>
			getSourcingMatrixColumns(
				matrixSuppliers,
				selectedAssignments,
				handleToggleSupplier,
				handleToggleAll,
				isReadOnly,
				awardedLineItemIds,
				handleRemoveSupplier
			),
		[
			matrixSuppliers,
			selectedAssignments,
			handleToggleSupplier,
			handleToggleAll,
			isReadOnly,
			awardedLineItemIds,
			handleRemoveSupplier,
		]
	);

	const supplierResponseColumns = useMemo(
		() => getSupplierResponseColumns(),
		[]
	);

	const reminderSelectionCount =
		Object.values(reminderSelection).filter(Boolean).length;

	function handleSendReminders() {
		if (!rfq || reminderSelectionCount === 0) return;
		// Selection is keyed by row (supplier, item) pair, not supplier alone -
		// a supplier can have multiple selected rows (multiple active items),
		// but the reminder itself is still sent once per supplier.
		const rowsById = new Map(
			supplierResponseRows.map((r) => [r.rowId, r.supplier.id])
		);
		const selectedRowIds = Object.entries(reminderSelection)
			.filter(([, selected]) => selected)
			.map(([rowId]) => rowId);
		const rfqSupplierIds = [
			...new Set(
				selectedRowIds
					.map((rowId) => rowsById.get(rowId))
					.filter((id): id is string => !!id)
			),
		];
		sendRemindersMutation.mutate(
			{ rfqId: rfq.id, rfqSupplierIds },
			{ onSuccess: () => setReminderSelection({}) }
		);
	}

	if (!shouldFetchRfq) {
		return (
			<LockedPlaceholder
				title='Sourcing & RFQ is locked'
				description='Unlocks once the Purchase Head approves the request and assigns a handler.'
			/>
		);
	}

	if (isRfqLoading) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	if (isRfqError) {
		return (
			<div className='flex items-center justify-center py-20 text-sm text-destructive'>
				Failed to load RFQ data. Please refresh and try again.
			</div>
		);
	}

	if (!rfq) {
		return isCancelled ? (
			<LockedPlaceholder
				title='This request has been cancelled'
				description='Sourcing never started on this request before it was cancelled.'
			/>
		) : (
			<CreateRfqPlaceholder
				requisitionId={requisition.id}
				isReadOnly={isReadOnly}
			/>
		);
	}

	const dueDate = rfq.rfqDueDate
		? new Date(rfq.rfqDueDate).toISOString().split('T')[0]
		: undefined;

	return (
		<>
			<div className='space-y-4 mt-2'>
				{isCancelled && (
					<div className='rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground'>
						This request was cancelled — showing sourcing history as of
						cancellation. Nothing here can be edited.
					</div>
				)}
				<Card className='rounded-2xl px-4 py-3 gap-0 shadow-none'>
					<div className='flex items-center gap-3 flex-wrap'>
						<span className='text-sm font-bold font-mono'>{rfq.rfqNumber}</span>

						<div className='flex items-center gap-3 ml-auto'>
							<div className='flex items-center gap-1.5'>
								<span className='text-sm text-muted-foreground'>Due</span>
								<DatePicker
									value={dueDate}
									onChange={(v) => {
										if (!v || isReadOnly) return;
										updateDueDateMutation.mutate({
											rfqId: rfq.id,
											rfqDueDate: new Date(v).toISOString(),
										});
									}}
									placeholder='Set due date'
									minDate={new Date()}
									disabled={isReadOnly}
								/>
							</div>
						</div>
					</div>
				</Card>

				{lineItems.length > 0 && (
					<PaginatedTable
						data={lineItems}
						columns={sourcingMatrixColumns}
						isLoading={false}
						page={1}
						totalCount={lineItems.length}
						pageSize={lineItems.length || 10}
						onPageChange={() => {}}
						emptyMessage='No line items.'
						stickyLastColumn={false}
						cellClassName='border-r border-border/60 last:border-r-0'
						headerCellClassName='border-r border-border/60 last:border-r-0 text-sm tracking-normal font-semibold text-gray-600 dark:text-gray-300'
						getCellClassName={getSourcingMatrixCellClassName}
						hidePagination
						toolbar={
							<div className='px-4 py-3 border-b border-border/60 flex items-start justify-between gap-3'>
								<div>
									<h2 className='text-sm font-semibold'>Sourcing matrix</h2>
									<p className='text-xs text-muted-foreground mt-0.5'>
										Tick which suppliers to source each item from, then send.
										{totalSelectionCount > 0 && (
											<span className='text-foreground font-medium ml-1'>
												{totalSelectionCount} selection
												{totalSelectionCount > 1 ? 's' : ''} not sent yet.
											</span>
										)}
									</p>
								</div>
								{!isReadOnly && !allItemsAwarded && (
									<div className='flex items-center gap-2 shrink-0'>
										<Button
											variant='outline'
											size='sm'
											className='gap-1.5'
											onClick={() => setAddSupplierOpen(true)}
										>
											<Plus className='size-3.5' />
											Add Supplier
										</Button>
										{totalSelectionCount > 0 && (
											<Button
												size='sm'
												className='gap-1.5'
												onClick={handleSendToSuppliers}
												disabled={sendToSuppliersMutation.isPending}
											>
												<Send className='size-3.5' />
												{sendToSuppliersMutation.isPending
													? 'Sending\u2026'
													: `Send RFQ to ${uniqueSupplierCount} supplier${uniqueSupplierCount > 1 ? 's' : ''}`}
											</Button>
										)}
									</div>
								)}
							</div>
						}
					/>
				)}

				{supplierResponseRows.length > 0 && (
					<PaginatedTable
						data={supplierResponseRows}
						columns={supplierResponseColumns}
						isLoading={false}
						page={1}
						totalCount={supplierResponseRows.length}
						pageSize={supplierResponseRows.length || 10}
						onPageChange={() => {}}
						emptyMessage='No suppliers invited yet.'
						hidePagination
						getRowId={(r) => r.rowId}
						rowSelection={reminderSelection}
						onRowSelectionChange={setReminderSelection}
						enableRowSelection={(row) =>
							isSupplierRowReminderable(row.original)
						}
						toolbar={
							<div className='px-4 py-3 border-b border-border/60 flex items-center justify-between gap-3'>
								<h2 className='text-sm font-semibold'>
									Supplier response status
								</h2>
								{!isReadOnly && (
									<Button
										variant='outline'
										size='sm'
										className='gap-1.5 shrink-0'
										disabled={
											reminderSelectionCount === 0 ||
											sendRemindersMutation.isPending
										}
										onClick={handleSendReminders}
									>
										<Bell className='size-3.5' />
										Send Reminder
										{reminderSelectionCount > 0 &&
											` (${reminderSelectionCount})`}
									</Button>
								)}
							</div>
						}
					/>
				)}
			</div>

			<AddSupplierModal
				open={addSupplierOpen}
				onClose={() => setAddSupplierOpen(false)}
				rfqId={rfq.id}
				requisitionId={requisition.id}
				lineItems={lineItems}
				existingSuppliers={rfq.rfqSuppliers ?? []}
			/>

			<ConfirmDialog
				open={!!supplierPendingRemoval}
				onOpenChange={(open) => !open && setSupplierPendingRemoval(null)}
				title='Remove supplier?'
				description={`${supplierPendingRemoval?.name ?? 'This supplier'} will be removed from sourcing for this RFQ. You can add them back later from "Add supplier".`}
				confirmLabel='Remove'
				confirmVariant='destructive'
				isPending={removeDraftSupplierMutation.isPending}
				onConfirm={confirmRemoveSupplier}
			/>
		</>
	);
}

function CreateRfqPlaceholder({
	requisitionId,
	isReadOnly,
}: {
	requisitionId: string;
	isReadOnly: boolean;
}) {
	const createRfqMutation = useCreateRfqMutation();
	return (
		<LockedPlaceholder
			title='No RFQ created yet'
			description={
				isReadOnly
					? 'The assigned Procurement Handler will create the RFQ.'
					: 'Create an RFQ to start sourcing suppliers for this requisition.'
			}
		>
			{!isReadOnly && (
				<Button
					size='sm'
					className='mt-4'
					onClick={() =>
						createRfqMutation.mutate({
							requisitionId,
							rfqDueDate: new Date(
								Date.now() + 7 * 24 * 60 * 60 * 1000
							).toISOString(),
						})
					}
					disabled={createRfqMutation.isPending}
				>
					{createRfqMutation.isPending ? 'Creating…' : 'Create RFQ'}
				</Button>
			)}
		</LockedPlaceholder>
	);
}
