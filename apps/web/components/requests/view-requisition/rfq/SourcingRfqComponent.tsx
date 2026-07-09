'use client';

import { AwardedStatusEnum } from '@repo/enums';
import type {
	LogQuotePayload,
	RequisitionType,
	RfqSupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Plus, Send } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { DatePicker } from '@/components/general/DatePicker';
import { PaginatedTable } from '@/components/paginated-table';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCreateRfqMutation,
	useEditQuoteMutation,
	useLogQuoteMutation,
	useRfqByRequisitionQuery,
	useSendToSuppliersMutation,
	useUpdateRfqDueDateMutation,
} from '@/queries';
import { RFQ_STATUS_CONFIG } from '../../rfq-status-config';
import { AddSupplierModal } from './AddSupplierModal';
import { LogQuoteModal } from './log-quote-modal';
import { getSourcingMatrixColumns } from './sourcing-matrix-columns';
import {
	buildAwardMap,
	getSupplierResponseColumns,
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
	const isReadOnly = !isAssignedHandler;

	const isUnlocked =
		requisition.status === 'SOURCING' || requisition.status === 'COMPARISON';

	const {
		data: rfq,
		isLoading: isRfqLoading,
		isError: isRfqError,
	} = useRfqByRequisitionQuery(requisition.id, isUnlocked);

	const [addSupplierOpen, setAddSupplierOpen] = useState(false);

	const [activeSupplier, setActiveSupplier] = useState<RfqSupplierType | null>(
		null
	);
	// Map<lineItemId, Set<supplierId>> — tracks selection per line × supplier
	const [selectedAssignments, setSelectedAssignments] = useState<
		Map<string, Set<string>>
	>(new Map());
	const logQuoteMutation = useLogQuoteMutation(requisition.id);
	const editQuoteMutation = useEditQuoteMutation(requisition.id, rfq?.id ?? '');
	const updateDueDateMutation = useUpdateRfqDueDateMutation(requisition.id);
	const sendToSuppliersMutation = useSendToSuppliersMutation(requisition.id);

	// DRAFT = not yet sent (sourcing matrix only)
	// INVITED + RESPONDED = sent (sourcing matrix + supplier responses)
	// DECLINED + LOCKED = excluded from both tables
	const draftSuppliers = useMemo(
		() =>
			(rfq?.rfqSuppliers ?? []).filter((s) => s.selectionStatus === 'DRAFT'),
		[rfq?.rfqSuppliers]
	);
	const invitedSuppliers = useMemo(
		() =>
			(rfq?.rfqSuppliers ?? []).filter(
				(s) =>
					s.selectionStatus === 'INVITED' || s.selectionStatus === 'RESPONDED'
			),
		[rfq?.rfqSuppliers]
	);

	const hasQuote = activeSupplier?.selectionStatus === 'RESPONDED';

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

	const sourcingMatrixColumns = useMemo(
		() =>
			getSourcingMatrixColumns(
				invitedSuppliers,
				draftSuppliers,
				selectedAssignments,
				handleToggleSupplier,
				handleToggleAll,
				isReadOnly,
				awardedLineItemIds
			),
		[
			invitedSuppliers,
			draftSuppliers,
			selectedAssignments,
			handleToggleSupplier,
			handleToggleAll,
			isReadOnly,
			awardedLineItemIds,
		]
	);

	// Build award map separately so column definitions only rebuild when award state changes.
	const awardMap = useMemo(() => buildAwardMap(lineItems), [lineItems]);
	const supplierResponseColumns = useMemo(
		() =>
			getSupplierResponseColumns(
				setActiveSupplier,
				awardMap,
				lineItems,
				isReadOnly
			),
		[awardMap, lineItems, isReadOnly]
	);

	if (!isUnlocked) {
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
		return (
			<CreateRfqPlaceholder
				requisitionId={requisition.id}
				isReadOnly={isReadOnly}
			/>
		);
	}

	const dueDate = rfq.rfqDueDate
		? new Date(rfq.rfqDueDate).toISOString().split('T')[0]
		: undefined;
	const rfqStatus =
		invitedSuppliers.length > 0
			? RFQ_STATUS_CONFIG.SENT
			: RFQ_STATUS_CONFIG.DRAFT;

	function handleSubmitQuote(data: LogQuotePayload) {
		if (!activeSupplier) return;
		const mutation = hasQuote ? editQuoteMutation : logQuoteMutation;
		mutation.mutate(
			{ rfqId: rfq?.id ?? '', rfqSupplierId: activeSupplier.id, data },
			{ onSuccess: () => setActiveSupplier(null) }
		);
	}

	return (
		<>
			<div className='space-y-4 mt-2'>
				<Card className='rounded-2xl px-4 py-3 gap-0 shadow-none'>
					<div className='flex items-center gap-3 flex-wrap'>
						<span className='text-sm font-bold font-mono'>{rfq.rfqNumber}</span>

						<div className='flex items-center gap-1.5'>
							<span
								className={`inline-block size-2 rounded-full ${rfqStatus.color}`}
							/>
							<span className='text-sm text-muted-foreground'>
								{rfqStatus.label}
							</span>
						</div>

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

						{totalSelectionCount > 0 && !isReadOnly && !allItemsAwarded && (
							<Button
								size='sm'
								className='ml-auto gap-1.5'
								onClick={handleSendToSuppliers}
								disabled={sendToSuppliersMutation.isPending}
							>
								<Send className='size-3.5' />
								{sendToSuppliersMutation.isPending
									? 'Sending…'
									: `Send RFQ to ${uniqueSupplierCount} supplier${uniqueSupplierCount > 1 ? 's' : ''}`}
							</Button>
						)}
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
									<Button
										variant='outline'
										size='sm'
										className='gap-1.5 shrink-0'
										onClick={() => setAddSupplierOpen(true)}
									>
										<Plus className='size-3.5' />
										Add Supplier
									</Button>
								)}
							</div>
						}
					/>
				)}

				{invitedSuppliers.length > 0 && (
					<PaginatedTable
						data={invitedSuppliers}
						columns={supplierResponseColumns}
						isLoading={false}
						page={1}
						totalCount={invitedSuppliers.length}
						pageSize={invitedSuppliers.length || 10}
						onPageChange={() => {}}
						emptyMessage='No suppliers invited yet.'
						hidePagination
						toolbar={
							<div className='px-4 py-3 border-b border-border/60'>
								<h2 className='text-sm font-semibold'>
									Supplier responses ({invitedSuppliers.length})
								</h2>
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

			<LogQuoteModal
				open={!!activeSupplier}
				rfqSupplier={activeSupplier}
				lineItems={lineItems.filter(
					(l) =>
						activeSupplier?.rfqSupplierItems.some(
							(si) => si.rfqLineId === l.id
						) && l.awardedStatus !== AwardedStatusEnum.APPROVED
				)}
				isPending={logQuoteMutation.isPending || editQuoteMutation.isPending}
				onSubmit={handleSubmitQuote}
				onClose={() => setActiveSupplier(null)}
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
