'use client';

import { AwardedStatusEnum, DesignationNameEnum } from '@repo/enums';
import type { LogQuotePayload, RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { formatDate } from '@repo/utils';
import { Check, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { useAuth } from '@/contexts/AuthContext';
import {
	useApproveAwardMutation,
	useAwardLineItemMutation,
	useEditQuoteMutation,
	useQuoteComparisonQuery,
	useRejectAwardMutation,
	useRfqByRequisitionQuery,
} from '@/queries';
import { RFQ_STATUS_CONFIG } from '../../rfq-status-config';
import { LogQuoteModal } from '../rfq/log-quote-modal';
import { AwardApprovalSummary } from './award-approval-summary';
import { ItemComparisonSection } from './item-comparison-section';
import { useFitScores, WEIGHT_FIELDS } from './use-fit-scores';

interface QuoteComparisonComponentProps {
	requisition: RequisitionType;
}

const UNLOCKED_STATUSES = new Set([
	'SOURCING',
	'COMPARISON',
	'ORDERED',
	'CLOSED',
]);

// Read-only after ordering — no more award changes allowed
const READONLY_STATUSES = new Set(['ORDERED', 'CLOSED']);

export function QuoteComparisonComponent({
	requisition,
}: QuoteComparisonComponentProps) {
	const currentUser = useAuth();
	const isUnlocked = UNLOCKED_STATUSES.has(requisition.status);
	const isReadOnly = READONLY_STATUSES.has(requisition.status);
	const isPurchaseHead =
		currentUser?.designation?.name === DesignationNameEnum.PURCHASE_HEAD &&
		currentUser?.id === requisition.purchaseHead?.id;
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
	} = useRfqByRequisitionQuery(requisition.id, isUnlocked);

	const {
		data: comparison,
		isLoading: isComparisonLoading,
		isError: isComparisonError,
	} = useQuoteComparisonQuery(rfq?.id ?? '', isUnlocked && !!rfq?.id);

	const rfqId = rfq?.id ?? '';

	const awardMutation = useAwardLineItemMutation(rfqId, requisition.id);
	const approveMutation = useApproveAwardMutation(rfqId, requisition.id);
	const rejectMutation = useRejectAwardMutation(rfqId, requisition.id);
	const editQuoteMutation = useEditQuoteMutation(requisition.id, rfqId);

	// Only the actively mutating line item's Confirm buttons are disabled.
	const pendingLineItemId = awardMutation.isPending
		? (awardMutation.variables?.lineItemId ?? null)
		: null;
	const isPending =
		approveMutation.isPending ||
		rejectMutation.isPending ||
		editQuoteMutation.isPending;

	const [collapsedItems, setCollapsedItems] = useState<Set<string>>(new Set());
	const [rejectingItemId, setRejectingItemId] = useState<string | null>(null);
	const [editSupplierId, setEditSupplierId] = useState<string | null>(null);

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

	const { weights, setWeights, totalWeight, fitScores } = useFitScores(
		comparison?.suppliers,
		sortedLineItems
	);

	function toggleCollapse(id: string) {
		setCollapsedItems((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	function collapseAll() {
		const allIds = new Set(sortedLineItems.map((l) => l.id));
		setCollapsedItems((prev) =>
			prev.size === allIds.size ? new Set() : allIds
		);
	}

	const activeEditSupplier =
		rfq?.rfqSuppliers?.find((s) => s.id === editSupplierId) ?? null;
	const editLineItems =
		rfq?.lineItems?.filter((l) =>
			activeEditSupplier?.rfqSupplierItems.some((si) => si.rfqLineId === l.id)
		) ?? [];

	function handleSubmitEdit(data: LogQuotePayload) {
		if (!rfqId || !editSupplierId) return;
		editQuoteMutation.mutate(
			{ rfqId, rfqSupplierId: editSupplierId, data },
			{ onSuccess: () => setEditSupplierId(null) }
		);
	}

	function handleConfirm(lineItemId: string, rfqSupplierId: string | null) {
		if (!rfqId) return;
		awardMutation.mutate({ lineItemId, data: { rfqSupplierId } });
	}

	function handleReject(lineItemId: string) {
		setRejectingItemId(lineItemId);
	}

	function submitReject(reason?: string) {
		if (!rfqId || !rejectingItemId || !reason?.trim()) return;
		rejectMutation.mutate(
			{ lineItemId: rejectingItemId, reason: reason.trim() },
			{ onSuccess: () => setRejectingItemId(null) }
		);
	}

	// ── Guards ──────────────────────────────────────────────────────────────

	if (!isUnlocked) {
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
		return (
			<LockedPlaceholder
				title='No quotes to compare'
				description='Once suppliers submit quotes they will appear here.'
			/>
		);
	}

	const rfqStatus = comparison?.suppliers.length
		? RFQ_STATUS_CONFIG.SENT
		: RFQ_STATUS_CONFIG.DRAFT;
	const allCollapsed = collapsedItems.size === sortedLineItems.length;

	const allAwardsApproved =
		sortedLineItems.length > 0 &&
		sortedLineItems.every(
			(l) => l.awardedStatus === AwardedStatusEnum.APPROVED
		);

	// ── Render ───────────────────────────────────────────────────────────────

	return (
		<>
			<div className='space-y-4 mt-3'>
				{/* RFQ header */}
				<Card className='rounded-2xl px-4 py-3 gap-0 shadow-none'>
					<div className='flex items-center gap-3 flex-wrap'>
						<span className='text-sm font-bold font-mono'>
							{comparison.rfqNumber}
						</span>
						<div className='flex items-center gap-1.5'>
							<span
								className={`inline-block size-2 rounded-full ${rfqStatus.color}`}
							/>
							<span className='text-sm text-muted-foreground'>
								{rfqStatus.label}
							</span>
						</div>
						{comparison.rfqDueDate && (
							<div className='flex items-center gap-1.5'>
								<span className='text-sm text-muted-foreground'>Due</span>
								<span className='text-sm font-medium'>
									{formatDate(comparison.rfqDueDate)}
								</span>
							</div>
						)}
					</div>
				</Card>

				{/* ISO weighting */}
				<Card className='rounded-2xl px-4 py-3 gap-0 shadow-none'>
					<div className='flex items-center justify-between mb-3'>
						<h2 className='text-sm font-semibold'>ISO comparison weighting</h2>
						<span
							className={`text-xs ${totalWeight === 100 ? 'text-muted-foreground' : 'text-amber-600 font-medium'}`}
						>
							{totalWeight === 100
								? 'Normalised to 100%'
								: `Total: ${totalWeight}% (should be 100)`}
						</span>
					</div>
					<div className='grid grid-cols-3 gap-x-6 gap-y-3 sm:grid-cols-6 items-end'>
						{WEIGHT_FIELDS.map((field) => (
							<div key={field.key}>
								<label
									htmlFor={`weight-${field.key}`}
									className='text-xs text-muted-foreground block mb-1 min-h-[2.5rem] flex items-end pb-1'
								>
									<span>
										{field.label}{' '}
										<span className='text-muted-foreground/60'>
											({weights[field.key]}%)
										</span>
									</span>
								</label>
								<Input
									id={`weight-${field.key}`}
									type='number'
									min={0}
									max={100}
									value={weights[field.key]}
									onChange={(e) =>
										setWeights((prev) => ({
											...prev,
											[field.key]: Number(e.target.value) || 0,
										}))
									}
									className='h-8 text-sm'
								/>
							</div>
						))}
					</div>
				</Card>

				{/* Per-item comparison */}
				<div className='space-y-3'>
					<div className='flex items-start justify-between'>
						<div>
							<h2 className='text-sm font-semibold'>
								Per-item supplier comparison
							</h2>
							<p className='text-xs text-muted-foreground mt-0.5'>
								Scroll cards sideways to compare suppliers. Confirm one supplier
								per item — a supplier can win several.
							</p>
						</div>
						<Button
							variant='ghost'
							size='sm'
							className='gap-1.5 text-muted-foreground shrink-0'
							onClick={collapseAll}
						>
							{allCollapsed ? (
								<>
									<ChevronsUpDown className='size-3.5' />
									Expand all
								</>
							) : (
								<>
									<ChevronsDownUp className='size-3.5' />
									Collapse all
								</>
							)}
						</Button>
					</div>

					{allAwardsApproved && (
						<div className='flex items-center gap-2 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40 px-4 py-3 text-sm text-green-700 dark:text-green-400 font-medium'>
							<Check className='size-4 shrink-0' />
							All awards approved by Purchase Head — purchase orders can now be
							raised.
						</div>
					)}

					{sortedLineItems.map((item, idx) => (
						<ItemComparisonSection
							key={item.id}
							item={item}
							itemIndex={idx}
							suppliers={comparison.suppliers}
							fitScores={fitScores}
							isCollapsed={collapsedItems.has(item.id)}
							onToggleCollapse={() => toggleCollapse(item.id)}
							onConfirm={handleConfirm}
							onEditSupplier={setEditSupplierId}
							isPending={isPending || pendingLineItemId === item.id}
							isReadOnly={isComparisonReadOnly}
						/>
					))}

					<AwardApprovalSummary
						lineItems={sortedLineItems}
						suppliers={comparison.suppliers}
						onApprove={(id) => approveMutation.mutate({ lineItemId: id })}
						onReject={handleReject}
						isPending={isPending}
						isReadOnly={isReadOnly || !(isPurchaseHead || isAssignedHandler)}
					/>
				</div>
			</div>

			{/* Edit quote modal */}
			<LogQuoteModal
				open={!!editSupplierId}
				rfqSupplier={activeEditSupplier}
				lineItems={editLineItems}
				isPending={editQuoteMutation.isPending}
				onSubmit={handleSubmitEdit}
				onClose={() => setEditSupplierId(null)}
			/>

			{/* Reject award dialog */}
			<ConfirmDialog
				open={!!rejectingItemId}
				onOpenChange={(open) => {
					if (!open) setRejectingItemId(null);
				}}
				title='Reject award'
				description='Provide a reason for rejecting this award. The line item will be unconfirmed and returned for re-selection.'
				confirmLabel='Reject'
				confirmVariant='destructive'
				isPending={rejectMutation.isPending}
				onConfirm={submitReject}
				showReasonInput
				reasonPlaceholder='Enter rejection reason...'
			/>
		</>
	);
}
