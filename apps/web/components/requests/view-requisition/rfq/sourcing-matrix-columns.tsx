import type { RfqLineItemType, RfqSupplierType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatDate } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';

export function getSourcingMatrixColumns(
	nonDraftSuppliers: RfqSupplierType[],
	draftSuppliers: RfqSupplierType[],
	selectedAssignments: Map<string, Set<string>>,
	onToggle: (lineItemId: string, supplierId: string) => void,
	onToggleAll: (
		lineItemIds: string[],
		supplierId: string,
		allSelected: boolean
	) => void,
	isReadOnly = false,
	awardedLineItemIds: Set<string> = new Set()
): ColumnDef<RfqLineItemType>[] {
	const itemCol: ColumnDef<RfqLineItemType> = {
		id: 'item',
		header: 'Item',
		size: 200,
		cell: ({ row }) => (
			<div>
				<p className='font-medium'>{row.original.item.itemName}</p>
				<p className='text-xs text-muted-foreground mt-0.5'>
					{row.original.item.quantity} {row.original.item.uom} · need by{' '}
					{formatDate(row.original.item.needByDate)}
				</p>
			</div>
		),
	};

	// Already sent/invited suppliers — read-only columns showing price or awaiting
	const sentCols: ColumnDef<RfqLineItemType>[] = nonDraftSuppliers.map((s) => ({
		id: `sent-${s.id}`,
		size: 200,
		header: () => (
			<div>
				<p>{s.supplier.name}</p>
				<p className='text-[11px] font-normal text-green-600 mt-0.5'>✓ Sent</p>
			</div>
		),
		cell: ({ row }) => {
			const quoted = s.rfqSupplierItems.find(
				(i) => i.rfqLineId === row.original.id
			);
			if (!quoted) {
				return <span className='text-xs text-muted-foreground'>—</span>;
			}
			if (!quoted.unitPrice || Number(quoted.unitPrice) === 0) {
				return <span className='text-xs text-muted-foreground'>Awaiting</span>;
			}
			return (
				<div>
					<p className='font-medium'>
						{s.currency ?? 'OMR'} {Number(quoted.unitPrice).toLocaleString()}
					</p>
					<p className='text-xs text-muted-foreground mt-0.5'>
						{formatDate(s.respondedAt ?? s.createdAt)}
					</p>
				</div>
			);
		},
	}));

	// DRAFT suppliers — show checkbox to select for sending
	const draftCols: ColumnDef<RfqLineItemType>[] = draftSuppliers.map((s) => ({
		id: `draft-${s.id}`,
		size: 200,
		header: ({ table }) => {
			const allLineItemIds = table
				.getCoreRowModel()
				.rows.map((r) => r.original.id);
			const selectableIds = allLineItemIds.filter(
				(id) => !awardedLineItemIds.has(id)
			);
			const allSelected =
				selectableIds.length > 0 &&
				selectableIds.every((id) =>
					selectedAssignments.get(id)?.has(s.supplier.id)
				);
			return (
				<div className='flex items-center gap-2'>
					<Checkbox
						checked={allSelected}
						onCheckedChange={() =>
							onToggleAll(selectableIds, s.supplier.id, allSelected)
						}
						aria-label={`Select all rows for ${s.supplier.name}`}
						disabled={isReadOnly || selectableIds.length === 0}
					/>
					<span>{s.supplier.name}</span>
				</div>
			);
		},
		cell: ({ row }) => {
			const lineItemId = row.original.id;
			const isAwarded = awardedLineItemIds.has(lineItemId);
			const lineSelections = selectedAssignments.get(lineItemId) ?? new Set();
			const isChecked = !isAwarded && lineSelections.has(s.supplier.id);
			return (
				<div className='flex items-center'>
					<Checkbox
						checked={isChecked}
						onCheckedChange={() => onToggle(lineItemId, s.supplier.id)}
						disabled={isReadOnly || isAwarded}
					/>
				</div>
			);
		},
	}));

	return [itemCol, ...sentCols, ...draftCols];
}
