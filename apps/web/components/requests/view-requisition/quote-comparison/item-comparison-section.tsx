'use client';

import type {
	LogQuoteFormValues,
	QuoteComparisonLineItemType,
	QuoteComparisonSupplierType,
} from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { formatMoney } from '@repo/utils';
import { ChevronDown, ChevronUp, Trophy } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import type { Control, UseFormReturn } from 'react-hook-form';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useAddLineItemAddedCostMutation,
	useDeleteLineItemAddedCostMutation,
	useRenameLineItemAddedCostMutation,
} from '@/queries';
import { ComparisonLabelColumn } from './ComparisonLabelColumn';
import {
	REQUISITION_HEADER_HEIGHT,
	SupplierComparisonCard,
} from './SupplierComparisonCard';

interface ItemComparisonSectionProps {
	item: QuoteComparisonLineItemType;
	itemIndex: number;
	suppliers: QuoteComparisonSupplierType[];
	fitScores: Map<string, number>;
	isCollapsed: boolean;
	onToggleCollapse: () => void;
	onConfirm: (lineItemId: string, rfqSupplierId: string | null) => void;
	onEditSupplier: (supplierId: string) => void;
	isPending: boolean;
	isReadOnly?: boolean;
	editingSupplierId: string | null;
	editControl: Control<LogQuoteFormValues> | null;
	editForm: UseFormReturn<LogQuoteFormValues> | null;
	getLineFormIndex: (rfqLineId: string) => number | undefined;
	onSaveEdit: () => void;
	isSavingEdit: boolean;
	requisitionId: string;
	rfqId: string;
}

export function ItemComparisonSection({
	item,
	itemIndex,
	suppliers,
	fitScores,
	isCollapsed,
	onToggleCollapse,
	onConfirm,
	onEditSupplier,
	isPending,
	isReadOnly = false,
	editingSupplierId,
	editControl,
	editForm,
	getLineFormIndex,
	onSaveEdit,
	isSavingEdit,
	requisitionId,
	rfqId,
}: ItemComparisonSectionProps) {
	const addAddedCost = useAddLineItemAddedCostMutation(requisitionId, rfqId);
	const renameAddedCost = useRenameLineItemAddedCostMutation(
		requisitionId,
		rfqId
	);
	const deleteAddedCost = useDeleteLineItemAddedCostMutation(
		requisitionId,
		rfqId
	);

	// Lowest price/total are only meaningful within a single currency - mixed
	// currencies aren't comparable without an FX rate, so byCurrency.size > 1
	// intentionally leaves lowestSupplierId/lowestTotal null (no badge) rather
	// than guessing. This is out of scope to "fix" further; it's the correct
	// intentional behavior for now.
	const lowestSupplierId = useMemo(() => {
		const byCurrency = new Map<string, { id: string; price: number }>();
		for (const supplier of suppliers) {
			const si = item.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);
			const price = si?.unitPrice;
			if (price == null || price <= 0) continue;
			const currency = supplier.currency ?? 'UNKNOWN';
			const existing = byCurrency.get(currency);
			if (!existing || price < existing.price) {
				byCurrency.set(currency, { id: supplier.id, price });
			}
		}
		if (byCurrency.size === 1) return [...byCurrency.values()][0]?.id ?? null;
		return null;
	}, [item, suppliers]);

	const bestFitSupplierId = useMemo(() => {
		let best: { id: string; score: number } | null = null;
		for (const supplier of suppliers) {
			const score = fitScores.get(supplier.id) ?? 0;
			// A score of 0 means no basis for comparison (e.g. no quotes at
			// all) - don't let the first supplier win "best fit" by default
			// when every supplier is tied at a meaningless 0.
			if (score > 0 && (!best || score > best.score)) {
				best = { id: supplier.id, score };
			}
		}
		return best?.id ?? null;
	}, [suppliers, fitScores]);

	// Lowest total (price + tax) across suppliers, shown in the collapsed
	// summary row - same currency-scoping rule as lowestSupplierId, since
	// totals in different currencies aren't comparable without an FX rate.
	const lowestTotal = useMemo(() => {
		const byCurrency = new Map<string, number>();
		for (const supplier of suppliers) {
			const si = item.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);
			if (!si?.unitPrice || si.unitPrice <= 0) continue;
			const subtotal = si.unitPrice * Number(item.quantity);
			const total = si.taxPct ? subtotal * (1 + si.taxPct / 100) : subtotal;
			const currency = supplier.currency ?? 'UNKNOWN';
			const existing = byCurrency.get(currency);
			if (existing == null || total < existing) byCurrency.set(currency, total);
		}
		if (byCurrency.size === 1) {
			const [currency, total] = [...byCurrency.entries()][0] as [
				string,
				number,
			];
			return { currency, total };
		}
		return null;
	}, [item, suppliers]);

	// Only suppliers actually requested for this item get a card - suppliers
	// with nothing to show ("Not requested for this item") are dropped
	// entirely instead of rendering an empty placeholder card.
	const requestedSuppliers = useMemo(
		() =>
			suppliers.flatMap((supplier) => {
				const si = item.supplierItems.find(
					(i) => i.rfqSupplierId === supplier.id
				);
				return si ? [{ supplier, si }] : [];
			}),
		[suppliers, item.supplierItems]
	);

	// Manual drag-to-reorder of the supplier cards - display order only, not
	// persisted or sent to the backend. Kept as a plain id list rather than
	// re-deriving from requestedSuppliers on every drag so a reorder doesn't
	// get wiped out by an unrelated refetch; new/removed suppliers are
	// reconciled against this list on render instead.
	const [dragOrder, setDragOrder] = useState<string[] | null>(null);
	const [draggedSupplierId, setDraggedSupplierId] = useState<string | null>(
		null
	);

	const orderedSuppliers = useMemo(() => {
		if (!dragOrder) return requestedSuppliers;
		const bySupplierId = new Map(
			requestedSuppliers.map((rs) => [rs.supplier.id, rs])
		);
		const ordered = dragOrder.flatMap((id) => {
			const rs = bySupplierId.get(id);
			return rs ? [rs] : [];
		});
		const orderedIds = new Set(dragOrder);
		const newlyAdded = requestedSuppliers.filter(
			(rs) => !orderedIds.has(rs.supplier.id)
		);
		return [...ordered, ...newlyAdded];
	}, [requestedSuppliers, dragOrder]);

	const handleDrop = useCallback(
		(targetSupplierId: string) => {
			setDraggedSupplierId((currentDraggedId) => {
				if (!currentDraggedId || currentDraggedId === targetSupplierId) {
					return currentDraggedId;
				}
				const currentOrder = orderedSuppliers.map((rs) => rs.supplier.id);
				const from = currentOrder.indexOf(currentDraggedId);
				const to = currentOrder.indexOf(targetSupplierId);
				if (from === -1 || to === -1) return currentDraggedId;
				const next = [...currentOrder];
				next.splice(from, 1);
				next.splice(to, 0, currentDraggedId);
				setDragOrder(next);
				return currentDraggedId;
			});
		},
		[orderedSuppliers]
	);

	// rejectionReason is stale now that confirming awards immediately with no
	// approval step, but is kept as a signal in case older data still has it.
	const isRejected = !item.rewardedSupplierId && !!item.rejectionReason;

	const awardedSupplier = item.rewardedSupplierId
		? suppliers.find((s) => s.id === item.rewardedSupplierId)
		: null;

	// Cost rows are named once at the item level (shared across every
	// supplier's card) - block adding another until the last one has a name,
	// so half-finished rows don't pile up. Also gate on the rename mutation
	// still being in flight, not just the cached label: the label can look
	// "empty" for a moment even after blur fires, and a fast round trip could
	// otherwise let a click through before the row is actually saved.
	const canAddAnotherCost =
		!item.isCancelled &&
		(item.addedCosts.length === 0 ||
			item.addedCosts[item.addedCosts.length - 1]?.label !== '') &&
		!renameAddedCost.isPending;

	const handleAddCost = useCallback(() => {
		if (item.isCancelled) return;
		addAddedCost.mutate({ lineItemId: item.id, label: '' });
	}, [addAddedCost, item.id, item.isCancelled]);

	const handleRenameCost = useCallback(
		(addedCostId: string, label: string) => {
			if (item.isCancelled) return;
			renameAddedCost.mutate({ addedCostId, label });
		},
		[renameAddedCost, item.isCancelled]
	);

	const [deleteCostId, setDeleteCostId] = useState<string | null>(null);

	const handleDeleteCost = useCallback(
		(addedCostId: string) => {
			if (item.isCancelled) return;
			setDeleteCostId(addedCostId);
		},
		[item.isCancelled]
	);

	const handleDragStart = useCallback((supplierId: string) => {
		setDraggedSupplierId(supplierId);
	}, []);

	const handleDragEnd = useCallback(() => {
		setDraggedSupplierId(null);
	}, []);

	return (
		<Card className='rounded-2xl shadow-none gap-0 py-0 overflow-hidden'>
			{/* Item header / collapse toggle */}
			<button
				type='button'
				className='flex items-center justify-between w-full px-4 py-3 hover:bg-secondary/30 transition-colors text-left'
				onClick={onToggleCollapse}
			>
				<div>
					<span className='inline-flex items-center gap-2'>
						<span className='inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold bg-muted text-muted-foreground uppercase tracking-wide'>
							Item {itemIndex + 1}
						</span>
						<span className='text-sm font-semibold'>{item.itemName}</span>
						{item.isCancelled && (
							<span className='inline-flex items-center rounded-full bg-red-100 dark:bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-400'>
								Cancelled
							</span>
						)}
						{!item.isCancelled && item.isPoLocked && (
							<span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground'>
								PO sent
							</span>
						)}
					</span>
					<p className='text-xs text-muted-foreground mt-1'>
						{Number(item.quantity).toLocaleString()} {item.uom}
						{lowestTotal && (
							<>
								{' · '}Lowest total{' '}
								<span className='text-green-600 font-medium'>
									{formatMoney(lowestTotal.total, lowestTotal.currency)}
								</span>
							</>
						)}
					</p>
					{isRejected && (
						<p className='mt-1 text-xs text-red-600 font-medium'>
							Sent back: {item.rejectionReason}
						</p>
					)}
				</div>
				<div className='flex items-center gap-2'>
					{/* Awarded supplier pill */}
					{awardedSupplier && !isRejected && (
						<span className='inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-green-600 text-white'>
							<Trophy className='size-3' />
							{awardedSupplier.supplierName}
						</span>
					)}
					<span className='inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium'>
						{isCollapsed ? (
							<>
								Open
								<ChevronDown className='size-3.5 text-muted-foreground' />
							</>
						) : (
							<>
								Close
								<ChevronUp className='size-3.5 text-muted-foreground' />
							</>
						)}
					</span>
				</div>
			</button>

			{/* Comparison body */}
			{!isCollapsed && requestedSuppliers.length === 0 && (
				<div className='border-t border-border/60 px-4 py-8 text-center'>
					<p className='text-sm text-muted-foreground'>
						No suppliers were sent this item - go to Sourcing & RFQ to assign
						suppliers.
					</p>
				</div>
			)}
			{!isCollapsed && requestedSuppliers.length > 0 && (
				<div className='border-t border-border/60 flex'>
					{/* ── Label column - lives outside the scrolling region
					entirely, so it never moves. Not relying on `sticky` here:
					this table's parent chain crosses several flex containers
					(Tabs > TabsContent > Card) and `position: sticky` needs an
					unbroken, correctly-sized ancestor chain to work - one wrong
					link anywhere upstream (now or in a future refactor) silently
					breaks it. A structurally separate column can't break that way. ── */}
					<ComparisonLabelColumn
						item={item}
						headerHeight={REQUISITION_HEADER_HEIGHT}
						currency={suppliers[0]?.currency}
						onRenameCost={handleRenameCost}
						onDeleteCost={handleDeleteCost}
						onAddCost={handleAddCost}
						isAddingCost={addAddedCost.isPending}
						canAddAnotherCost={canAddAnotherCost}
					/>

					<div className='overflow-x-auto min-w-0 flex-1'>
						<div
							className='flex gap-3 py-4 pr-4 pl-3'
							style={{ minWidth: orderedSuppliers.length * 220 }}
						>
							{/* ── Supplier cards - only suppliers actually requested for this item ── */}
							{orderedSuppliers.map(({ supplier, si }) => {
								const isEditing =
									editingSupplierId === supplier.id && editControl !== null;

								return (
									<SupplierComparisonCard
										key={supplier.id}
										item={item}
										supplier={supplier}
										si={si}
										isLowest={lowestSupplierId === supplier.id}
										isBestFit={bestFitSupplierId === supplier.id}
										isConfirmed={item.rewardedSupplierId === supplier.id}
										isReadOnly={
											isReadOnly || item.isCancelled || item.isPoLocked
										}
										isPending={isPending}
										fitScore={fitScores.get(supplier.id) ?? 0}
										isEditing={isEditing}
										isEditingDisabled={!isEditing && editingSupplierId !== null}
										editControl={editControl}
										editForm={editForm}
										lineFormIndex={getLineFormIndex(item.id)}
										onEditToggle={() => onEditSupplier(supplier.id)}
										onConfirm={onConfirm}
										onSaveEdit={onSaveEdit}
										isSavingEdit={isSavingEdit}
										isDragging={draggedSupplierId === supplier.id}
										onDragStart={() => handleDragStart(supplier.id)}
										onDragEnd={handleDragEnd}
										onDropOnto={() => handleDrop(supplier.id)}
									/>
								);
							})}
						</div>
					</div>
				</div>
			)}

			<ConfirmDialog
				open={!!deleteCostId}
				onOpenChange={(open) => !open && setDeleteCostId(null)}
				title='Delete cost row?'
				description='This removes the cost row and any amounts entered for it across every supplier. This cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteAddedCost.isPending}
				onConfirm={() => {
					if (deleteCostId) {
						deleteAddedCost.mutate(
							{ addedCostId: deleteCostId },
							{ onSuccess: () => setDeleteCostId(null) }
						);
					}
				}}
			/>
		</Card>
	);
}
