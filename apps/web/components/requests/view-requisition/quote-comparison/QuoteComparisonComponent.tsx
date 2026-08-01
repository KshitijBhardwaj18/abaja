'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogQuoteSchema } from '@repo/schemas';
import type {
	LogQuoteFormValues,
	LogQuotePayload,
	RequisitionType,
} from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { Form } from '@repo/ui/components/form';
import { formatDate } from '@repo/utils';
import { Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { StatusPill } from '@/components/shared/status-pill';
import { useAuth } from '@/contexts/AuthContext';
import {
	useAwardLineItemMutation,
	useEditQuoteMutation,
	useQuoteComparisonQuery,
	useRfqByRequisitionQuery,
} from '@/queries';
import { RFQ_STATUS_CONFIG } from '../../rfq-status-config';
import { ItemComparisonSection } from './item-comparison-section';
import { useFitScores } from './use-fit-scores';

interface QuoteComparisonComponentProps {
	requisition: RequisitionType;
}

const UNLOCKED_STATUSES = new Set([
	'SOURCING',
	'COMPARISON',
	'ORDERED',
	'CLOSED',
]);

// Read-only after ordering - no more award changes allowed. CANCELLED is
// also read-only: whatever comparison progress existed at the moment of
// cancellation stays visible as frozen history, not editable.
const READONLY_STATUSES = new Set(['ORDERED', 'CLOSED', 'CANCELLED']);

// Fetch and render comparison data for any status that's either currently
// unlocked, or was reached before the requisition was cancelled - only a
// requisition that never got past sourcing has nothing to show here.
const FETCHABLE_STATUSES = new Set([...UNLOCKED_STATUSES, 'CANCELLED']);

export function QuoteComparisonComponent({
	requisition,
}: QuoteComparisonComponentProps) {
	const currentUser = useAuth();
	const isCancelled = requisition.status === 'CANCELLED';
	const shouldFetch = FETCHABLE_STATUSES.has(requisition.status);
	const isReadOnly = READONLY_STATUSES.has(requisition.status);
	const isAssignedHandler =
		!!currentUser?.id &&
		(currentUser.id === requisition.procurementHandler?.id ||
			currentUser.id === requisition.purchaseHead?.id ||
			requisition.lines.some((l) => l.handler?.id === currentUser.id));
	const isComparisonReadOnly = isReadOnly || !isAssignedHandler;

	const {
		data: rfq,
		isLoading: isRfqLoading,
		isError: isRfqError,
	} = useRfqByRequisitionQuery(requisition.id, shouldFetch);

	const {
		data: comparison,
		isLoading: isComparisonLoading,
		isError: isComparisonError,
	} = useQuoteComparisonQuery(rfq?.id ?? '', shouldFetch && !!rfq?.id);

	const rfqId = rfq?.id ?? '';

	const awardMutation = useAwardLineItemMutation(rfqId, requisition.id);
	const editQuoteMutation = useEditQuoteMutation(requisition.id, rfqId);

	// Only the actively mutating line item's Confirm buttons are disabled.
	const pendingLineItemId = awardMutation.isPending
		? (awardMutation.variables?.lineItemId ?? null)
		: null;
	const isPending = editQuoteMutation.isPending;

	const [collapsedItems, setCollapsedItems] = useState<Set<string>>(new Set());
	const [editSupplierId, setEditSupplierId] = useState<string | null>(null);
	const [awardChangeTarget, setAwardChangeTarget] = useState<{
		lineItemId: string;
		itemName: string;
		currentSupplierName: string;
		newSupplierId: string | null;
		newSupplierName: string | null;
	} | null>(null);

	// Stable line item order matching the Request tab (requisition.lines order).
	const sortedLineItems = useMemo(() => {
		if (!comparison) return [];
		if (!rfq?.lineItems?.length) return comparison.lineItems;
		const reqOrder = new Map(requisition.lines.map((l, i) => [l.id, i]));
		const rfqPos = new Map(
			rfq.lineItems.map((l) => [l.id, reqOrder.get(l.itemId) ?? 999])
		);
		return [...comparison.lineItems].sort(
			(a, b) => (rfqPos.get(a.id) ?? 999) - (rfqPos.get(b.id) ?? 999)
		);
	}, [comparison, rfq, requisition.lines]);

	const { fitScoresByLineItem } = useFitScores(
		comparison?.suppliers,
		sortedLineItems
	);
	const emptyFitScores = useMemo(() => new Map<string, number>(), []);

	function toggleCollapse(id: string) {
		setCollapsedItems((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	const activeEditSupplier =
		rfq?.rfqSuppliers?.find((s) => s.id === editSupplierId) ?? null;
	const editLineItems = useMemo(() => {
		if (!editSupplierId) return [];
		const supplier = rfq?.rfqSuppliers?.find((s) => s.id === editSupplierId);
		return (
			rfq?.lineItems?.filter((l) =>
				supplier?.rfqSupplierItems.some((si) => si.rfqLineId === l.id)
			) ?? []
		);
	}, [rfq, editSupplierId]);

	const editForm = useForm<LogQuoteFormValues>({
		resolver: zodResolver(LogQuoteSchema),
		defaultValues: {
			currency: 'OMR',
			quoteValidUntil: '',
			discountPct: undefined,
			rateToOmanRial: undefined,
			remarks: '',
			qualifications: [],
			lines: [],
		},
	});

	// Reset the form only when switching to edit a *different* supplier (or
	// closing), keyed on the id alone - not on the derived supplier/line-item
	// objects, which are new references on every render and would otherwise
	// wipe in-progress edits on any background refetch.
	// biome-ignore lint/correctness/useExhaustiveDependencies: intentional - see comment above
	useEffect(() => {
		if (!activeEditSupplier) return;
		// Currency/valid-until/discount/qualifications/remarks are no longer
		// editable inline (only price/tax/lead time/payment terms are, per
		// item, on the cards below) - carry the supplier's existing values
		// forward unchanged. A brand new quote has no valid-until date yet,
		// so default it to 30 days out since the backend requires it.
		const defaultValidUntil = new Date();
		defaultValidUntil.setDate(defaultValidUntil.getDate() + 30);
		editForm.reset({
			currency: activeEditSupplier.currency ?? 'OMR',
			quoteValidUntil: activeEditSupplier.quoteValidUntil
				? (new Date(activeEditSupplier.quoteValidUntil)
						.toISOString()
						.split('T')[0] ?? '')
				: (defaultValidUntil.toISOString().split('T')[0] ?? ''),
			discountPct:
				activeEditSupplier.discountPct != null
					? Number(activeEditSupplier.discountPct)
					: undefined,
			rateToOmanRial:
				activeEditSupplier.rateToOmanRial != null
					? Number(activeEditSupplier.rateToOmanRial)
					: undefined,
			remarks: activeEditSupplier.remarks ?? '',
			qualifications: activeEditSupplier.qualifications ?? [],
			lines: editLineItems.map((l) => {
				const existing = activeEditSupplier.rfqSupplierItems.find(
					(i) => i.rfqLineId === l.id
				);
				return {
					rfqLineId: l.id,
					unitPrice:
						existing?.unitPrice != null ? Number(existing.unitPrice) : 0,
					taxPct:
						existing?.taxPct != null ? Number(existing.taxPct) : undefined,
					leadTimeDays: existing?.leadTimeDays ?? undefined,
					paymentTerms: existing?.paymentTerms ?? undefined,
					// amount comes off the wire as a Prisma Decimal (serializes to a
					// string) - must be coerced to a number here, same as
					// unitPrice/taxPct above, or it silently fails the form's zod
					// validation on save.
					addedCostAmounts: (existing?.addedCostAmounts ?? []).map((a) => ({
						addedCostId: a.addedCostId,
						amount: Number(a.amount),
					})),
				};
			}),
		});
	}, [editSupplierId]);

	// Index is derived from editLineItems' fixed order, matching exactly how
	// editForm.reset() populates the `lines` array - NOT from a live watch of
	// the form (which changes on every keystroke and would rebuild this map,
	// and the callback identity passed down through props, on every render,
	// causing inputs to rebind mid-type).
	const lineFormIndexByRfqLineId = useMemo(() => {
		const map = new Map<string, number>();
		editLineItems.forEach((l, i) => {
			map.set(l.id, i);
		});
		return map;
	}, [editLineItems]);

	function toggleEditSupplier(supplierId: string) {
		setEditSupplierId((prev) => (prev === supplierId ? null : supplierId));
	}

	function handleSubmitEdit(data: LogQuotePayload) {
		if (!rfqId || !editSupplierId) return;
		editQuoteMutation.mutate(
			{ rfqId, rfqSupplierId: editSupplierId, data },
			{ onSuccess: () => setEditSupplierId(null) }
		);
	}

	function handleConfirm(lineItemId: string, rfqSupplierId: string | null) {
		if (!rfqId) return;
		const item = sortedLineItems.find((l) => l.id === lineItemId);
		if (!item) return;

		// Unconfirming, or confirming a *different* supplier than the one
		// already awarded (a switch), both change an existing award - either
		// way that needs a second step instead of applying immediately.
		if (
			rfqSupplierId === null ||
			(item.rewardedSupplierId !== null &&
				item.rewardedSupplierId !== rfqSupplierId)
		) {
			const currentSupplier = comparison?.suppliers.find(
				(s) => s.id === item.rewardedSupplierId
			);
			const newSupplier =
				rfqSupplierId !== null
					? comparison?.suppliers.find((s) => s.id === rfqSupplierId)
					: null;
			setAwardChangeTarget({
				lineItemId,
				itemName: item.itemName,
				currentSupplierName: currentSupplier?.supplierName ?? 'This supplier',
				newSupplierId: rfqSupplierId,
				newSupplierName: newSupplier?.supplierName ?? null,
			});
			return;
		}
		awardMutation.mutate({ lineItemId, data: { rfqSupplierId } });
	}

	function handleAwardChangeConfirm() {
		if (!awardChangeTarget) return;
		awardMutation.mutate(
			{
				lineItemId: awardChangeTarget.lineItemId,
				data: { rfqSupplierId: awardChangeTarget.newSupplierId },
			},
			{ onSuccess: () => setAwardChangeTarget(null) }
		);
	}

	// ── Guards ──────────────────────────────────────────────────────────────

	if (!shouldFetch) {
		return (
			<LockedPlaceholder
				title='Quote Comparison is locked'
				description='Log at least one quote to compare.'
			/>
		);
	}

	if (isRfqLoading || isComparisonLoading) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	if (isRfqError || isComparisonError) {
		return (
			<LockedPlaceholder
				title='Failed to load comparison'
				description='There was an error loading the quote data. Please refresh the page.'
			/>
		);
	}

	if (!comparison || comparison.suppliers.length === 0) {
		return isCancelled ? (
			<LockedPlaceholder
				title='This request has been cancelled'
				description='No quotes had been logged for comparison before this request was cancelled.'
			/>
		) : (
			<LockedPlaceholder
				title='No quotes to compare'
				description='Once suppliers submit quotes they will appear here.'
			/>
		);
	}

	// Cancelled items don't count toward the "all awarded" check - a request
	// where every remaining (non-cancelled) item has been awarded should read
	// as fully awarded, even if one item along the way was cancelled.
	const awardableLineItems = sortedLineItems.filter((l) => !l.isCancelled);
	const allItemsAwarded =
		awardableLineItems.length > 0 &&
		awardableLineItems.every((l) => l.rewardedSupplierId !== null);

	const rfqStatus = allItemsAwarded
		? RFQ_STATUS_CONFIG.AWARDED
		: comparison?.suppliers.length
			? RFQ_STATUS_CONFIG.SENT
			: RFQ_STATUS_CONFIG.DRAFT;

	// ── Render ───────────────────────────────────────────────────────────────

	return (
		<Form {...editForm}>
			<div className='space-y-4 mt-3'>
				{isCancelled && (
					<div className='rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground'>
						This request was cancelled — showing quote comparison history as of
						cancellation. Nothing here can be edited.
					</div>
				)}
				{/* RFQ header */}
				<Card className='rounded-2xl px-4 py-3 gap-0 shadow-none'>
					<div className='flex items-center gap-3 flex-wrap'>
						<span className='text-sm font-bold font-mono'>
							{comparison.rfqNumber}
						</span>
						<StatusPill
							label={rfqStatus.label}
							dot={rfqStatus.color}
							bg={rfqStatus.bg}
							border={rfqStatus.border}
						/>
						{comparison.rfqDueDate && (
							<div className='flex items-center gap-1.5 ml-auto'>
								<span className='text-sm text-muted-foreground'>Due</span>
								<span className='text-sm font-medium'>
									{formatDate(comparison.rfqDueDate)}
								</span>
							</div>
						)}
					</div>
				</Card>

				{/* Per-item comparison */}
				<div className='space-y-3'>
					<div>
						<h2 className='text-sm font-semibold'>
							Per-item supplier comparison
						</h2>
						<p className='text-xs text-muted-foreground mt-0.5'>
							Drag a card by its grip to reorder. Edit a card to update price,
							tax, lead time and payment terms, then confirm one supplier per
							item.
						</p>
						<p className='text-xs text-muted-foreground mt-0.5'>
							Pick an item to open its comparison. Each card is a supplier in
							its quoted currency, and the lowest total cost is highlighted
							green.
						</p>
					</div>

					{allItemsAwarded && (
						<div className='flex items-center gap-2 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40 px-4 py-3 text-sm text-green-700 dark:text-green-400 font-medium'>
							<Check className='size-4 shrink-0' />
							All items awarded - purchase orders can now be raised.
						</div>
					)}

					{sortedLineItems.map((item, idx) => (
						<ItemComparisonSection
							key={item.id}
							item={item}
							itemIndex={idx}
							suppliers={comparison.suppliers}
							fitScores={fitScoresByLineItem.get(item.id) ?? emptyFitScores}
							isCollapsed={collapsedItems.has(item.id)}
							onToggleCollapse={() => toggleCollapse(item.id)}
							onConfirm={handleConfirm}
							onEditSupplier={toggleEditSupplier}
							isPending={isPending || pendingLineItemId === item.id}
							isReadOnly={isComparisonReadOnly}
							editingSupplierId={editSupplierId}
							editControl={editSupplierId ? editForm.control : null}
							editForm={editSupplierId ? editForm : null}
							getLineFormIndex={(rfqLineId) =>
								lineFormIndexByRfqLineId.get(rfqLineId)
							}
							onSaveEdit={editForm.handleSubmit(handleSubmitEdit)}
							isSavingEdit={editQuoteMutation.isPending}
							requisitionId={requisition.id}
							rfqId={rfqId}
						/>
					))}
				</div>
			</div>

			<ConfirmDialog
				open={!!awardChangeTarget}
				onOpenChange={(open) => {
					if (!open) setAwardChangeTarget(null);
				}}
				title={
					awardChangeTarget?.newSupplierId
						? 'Switch the awarded supplier?'
						: 'Unconfirm this award?'
				}
				description={
					awardChangeTarget
						? awardChangeTarget.newSupplierId
							? `${awardChangeTarget.currentSupplierName} is currently awarded ${awardChangeTarget.itemName}. Switching to ${awardChangeTarget.newSupplierName} replaces that award.`
							: `${awardChangeTarget.currentSupplierName} is currently awarded ${awardChangeTarget.itemName}. Unconfirming reopens the item - you'll need to award a supplier again before a PO can be raised.`
						: ''
				}
				confirmLabel={
					awardChangeTarget?.newSupplierId ? 'Switch award' : 'Unconfirm'
				}
				cancelLabel='Keep award'
				confirmVariant='destructive'
				isPending={awardMutation.isPending}
				onConfirm={handleAwardChangeConfirm}
			/>
		</Form>
	);
}
