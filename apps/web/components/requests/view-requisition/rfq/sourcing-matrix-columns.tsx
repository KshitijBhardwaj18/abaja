import type { RfqLineItemType, RfqSupplierType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatDate, formatMoney } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Clock, X } from 'lucide-react';

export function getSourcingMatrixColumns(
	suppliers: RfqSupplierType[],
	selectedAssignments: Map<string, Set<string>>,
	onToggle: (lineItemId: string, supplierId: string) => void,
	onToggleAll: (
		lineItemIds: string[],
		supplierId: string,
		allSelected: boolean
	) => void,
	isReadOnly = false,
	awardedLineItemIds: Set<string> = new Set(),
	onRemove?: (rfqSupplierId: string) => void
): ColumnDef<RfqLineItemType>[] {
	const itemCol: ColumnDef<RfqLineItemType> = {
		id: 'item',
		header: 'Item',
		size: 200,
		cell: ({ row }) => (
			<div>
				<div className='flex items-center gap-2'>
					<p className='font-bold'>{row.original.item.itemName}</p>
					{row.original.item.status === 'CANCELLED' && (
						<span className='inline-flex items-center rounded-full bg-red-100 dark:bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-400'>
							Cancelled
						</span>
					)}
				</div>
				<p className='text-xs text-muted-foreground mt-0.5'>
					{row.original.item.quantity} {row.original.item.uom} · need by{' '}
					{formatDate(row.original.item.needByDate)}
				</p>
			</div>
		),
	};

	// Each supplier column decides sent-vs-selectable per (item, supplier)
	// cell - a supplier already sent/responded on a *different* item on this
	// RFQ can still be freshly ticked and sent for an item they haven't
	// received yet, since being "sent" is tracked per item, not per supplier.
	//
	// "✓ Sent" in the header must only reflect items actually VISIBLE in this
	// table - a viewer only sees the line items they're scoped to (e.g. a
	// handler assigned to just one item on a multi-item RFQ), and a supplier
	// sent on a *different* handler's item (invisible here) must not show as
	// "Sent" on a table where, from this viewer's perspective, nothing was
	// ever sent to them.
	const supplierCols: ColumnDef<RfqLineItemType>[] = suppliers.map((s) => {
		return {
			id: `supplier-${s.id}`,
			size: 200,
			header: ({ table }) => {
				const allRows = table.getCoreRowModel().rows;
				// Cancelled items don't count toward "Sent" either - that
				// item's process is dead, so a supplier who was only ever sent
				// the now-cancelled item shouldn't show as "Sent" here.
				const activeVisibleLineIds = new Set(
					allRows
						.filter((r) => r.original.item.status !== 'CANCELLED')
						.map((r) => r.original.id)
				);
				const hasAnySent = s.rfqSupplierItems.some((i) =>
					activeVisibleLineIds.has(i.rfqLineId)
				);
				const selectableIds = allRows
					.filter(
						(r) =>
							!awardedLineItemIds.has(r.original.id) &&
							r.original.item.status !== 'CANCELLED' &&
							!s.rfqSupplierItems.some((i) => i.rfqLineId === r.original.id)
					)
					.map((r) => r.original.id);
				const allSelected =
					selectableIds.length > 0 &&
					selectableIds.every((id) =>
						selectedAssignments.get(id)?.has(s.supplier.id)
					);
				const isDraft = s.selectionStatus === 'DRAFT';
				return (
					<div className='text-center'>
						<div className='flex items-center justify-center gap-1.5'>
							<span className='truncate max-w-[140px]' title={s.supplier.name}>
								{s.supplier.name}
							</span>
							{isDraft && !isReadOnly && onRemove && (
								<button
									type='button'
									className='text-muted-foreground hover:text-destructive transition-colors shrink-0'
									onClick={() => onRemove(s.id)}
									aria-label={`Remove ${s.supplier.name}`}
								>
									<X className='size-3.5' />
								</button>
							)}
						</div>
						<div className='flex items-center justify-center gap-2 mt-0.5'>
							{selectableIds.length > 0 && (
								<Checkbox
									checked={allSelected}
									onCheckedChange={() =>
										onToggleAll(selectableIds, s.supplier.id, allSelected)
									}
									aria-label={`Select all rows for ${s.supplier.name}`}
									disabled={isReadOnly}
								/>
							)}
						</div>
						{hasAnySent && (
							<p className='text-[11px] font-normal text-green-600 mt-0.5'>
								✓ Sent
							</p>
						)}
					</div>
				);
			},
			cell: ({ row }) => {
				const lineItemId = row.original.id;
				const isLineCancelled = row.original.item.status === 'CANCELLED';
				const quoted = s.rfqSupplierItems.find(
					(i) => i.rfqLineId === lineItemId
				);

				if (quoted) {
					if (!quoted.unitPrice || Number(quoted.unitPrice) === 0) {
						return (
							<div className='flex items-center justify-center gap-1.5 text-xs text-muted-foreground'>
								<Clock className='size-3.5' />
								Awaiting
							</div>
						);
					}
					const isAwardedSupplier = row.original.rewardedSupplierId === s.id;
					return (
						<p
							className={`text-center font-semibold tabular-nums ${isAwardedSupplier ? 'text-green-700 dark:text-green-400' : ''}`}
						>
							{formatMoney(Number(quoted.unitPrice), s.currency ?? 'OMR')}
						</p>
					);
				}

				const isAwarded = awardedLineItemIds.has(lineItemId);
				const lineSelections = selectedAssignments.get(lineItemId) ?? new Set();
				const isChecked = !isAwarded && lineSelections.has(s.supplier.id);
				return (
					<div className='flex items-center justify-center'>
						<Checkbox
							checked={isChecked}
							onCheckedChange={() => onToggle(lineItemId, s.supplier.id)}
							disabled={isReadOnly || isAwarded || isLineCancelled}
						/>
					</div>
				);
			},
		};
	});

	return [itemCol, ...supplierCols];
}

/**
 * Tints the actual <td> for the awarded supplier's cell on a line item, so
 * the highlight fills the real cell box (border to border, full row height)
 * instead of a child div trying to reverse-engineer the cell's padding.
 */
export function getSourcingMatrixCellClassName(
	row: RfqLineItemType,
	columnId: string
): string {
	// The sticky first column (Item) otherwise falls back to --muted via the
	// .sticky-cell/.sticky-head CSS vars - force it to the same flat white as
	// the rest of this table.
	if (columnId === 'item') return '!bg-card';
	if (!columnId.startsWith('supplier-')) return '';
	const supplierId = columnId.slice('supplier-'.length);
	return row.rewardedSupplierId === supplierId
		? 'bg-green-100 dark:bg-green-500/15'
		: '';
}
