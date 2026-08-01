import { AwardedStatusEnum } from '@repo/enums';
import type {
	RfqLineItemType,
	RfqSupplierStatus,
	RfqSupplierType,
} from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatDateTime } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { StatusPill } from '@/components/shared/status-pill';
import { RFQ_SUPPLIER_STATUS_CONFIG } from '../../rfq-status-config';

// One row per (supplier, item) pair - a supplier quoting on multiple items
// gets one row per item, since each item can be in a completely different
// state (one awarded, one cancelled, one still invited) that a single
// blanket per-supplier row would otherwise hide.
export type SupplierResponseRow = {
	rowId: string;
	supplier: RfqSupplierType;
	item: RfqLineItemType;
};

// A reminder is only useful while a supplier hasn't quoted yet - once
// they're "Quote in" (or the item is cancelled/awarded), sending one more
// doesn't do anything.
export function isSupplierRowReminderable(row: SupplierResponseRow): boolean {
	const { supplier, item } = row;
	if (item.item.status === 'CANCELLED') return false;
	const isAwardedForThisItem =
		item.rewardedSupplierId === supplier.id &&
		item.awardedStatus === AwardedStatusEnum.APPROVED;
	if (isAwardedForThisItem) return false;
	const si = supplier.rfqSupplierItems.find((i) => i.rfqLineId === item.id);
	const isQuoted = si?.unitPrice != null && Number(si.unitPrice) > 0;
	return !isQuoted;
}

export function buildSupplierResponseRows(
	suppliers: RfqSupplierType[],
	visibleLineItemsById: Map<string, RfqLineItemType>
): SupplierResponseRow[] {
	const rows: SupplierResponseRow[] = [];
	for (const supplier of suppliers) {
		for (const si of supplier.rfqSupplierItems) {
			const item = visibleLineItemsById.get(si.rfqLineId);
			if (!item) continue;
			rows.push({
				rowId: `${supplier.id}-${item.id}`,
				supplier,
				item,
			});
		}
	}
	return rows;
}

/**
 * Column definitions are stable - read-only tracking, quote editing happens
 * inline on the Quote Comparison tab.
 */
export function getSupplierResponseColumns(): ColumnDef<SupplierResponseRow>[] {
	return [
		{
			id: 'select',
			size: 30,
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
					onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
					aria-label='Select all'
				/>
			),
			cell: ({ row }) => (
				<Checkbox
					checked={row.getIsSelected()}
					onCheckedChange={(value) => row.toggleSelected(!!value)}
					disabled={!row.getCanSelect()}
					aria-label='Select row'
				/>
			),
			enableSorting: false,
			enableHiding: false,
		},
		{
			id: 'supplier',
			header: 'Supplier',
			cell: ({ row }) => (
				<p className='text-sm font-semibold'>
					{row.original.supplier.supplier.name}
				</p>
			),
		},
		{
			id: 'item',
			header: 'Item',
			cell: ({ row }) => (
				<p className='text-sm text-muted-foreground truncate max-w-[200px]'>
					{row.original.item.item.itemName}
				</p>
			),
		},
		{
			id: 'status',
			header: 'Status',
			size: 140,
			cell: ({ row }) => {
				const { supplier, item } = row.original;

				if (item.item.status === 'CANCELLED') {
					return (
						<span className='inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400'>
							<span className='inline-block size-1.5 rounded-full bg-red-500' />
							Cancelled
						</span>
					);
				}

				const isAwardedForThisItem =
					item.rewardedSupplierId === supplier.id &&
					item.awardedStatus === AwardedStatusEnum.APPROVED;

				if (isAwardedForThisItem) {
					return (
						<span className='inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-sm font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400'>
							<span className='inline-block size-1.5 rounded-full bg-green-500' />
							Awarded
						</span>
					);
				}

				const si = supplier.rfqSupplierItems.find(
					(i) => i.rfqLineId === item.id
				);
				const isQuoted = si?.unitPrice != null && Number(si.unitPrice) > 0;
				const effectiveStatus: RfqSupplierStatus =
					supplier.selectionStatus === 'DECLINED' ||
					supplier.selectionStatus === 'LOCKED' ||
					supplier.selectionStatus === 'QUOTE_DRAFTED'
						? supplier.selectionStatus
						: isQuoted
							? 'RESPONDED'
							: 'INVITED';
				const status =
					RFQ_SUPPLIER_STATUS_CONFIG[effectiveStatus] ??
					RFQ_SUPPLIER_STATUS_CONFIG.INVITED;
				return (
					<StatusPill
						label={status.label}
						dot={status.color}
						bg={status.bg}
						border={status.border}
					/>
				);
			},
		},
		{
			id: 'lastActivity',
			header: 'Last activity',
			size: 160,
			cell: ({ row }) => {
				const s = row.original.supplier;
				const ts = s.respondedAt ?? s.updatedAt ?? s.createdAt;
				return (
					<span className='text-sm text-muted-foreground'>
						{ts ? formatDateTime(ts) : '-'}
					</span>
				);
			},
		},
		{
			id: 'lastReminderSent',
			header: 'Last reminder sent',
			size: 180,
			cell: ({ row }) => {
				const { supplier, item } = row.original;
				if (item.item.status === 'CANCELLED') {
					return (
						<span className='text-sm text-muted-foreground/60'>
							Not needed — cancelled
						</span>
					);
				}
				const isAwardedForThisItem =
					item.rewardedSupplierId === supplier.id &&
					item.awardedStatus === AwardedStatusEnum.APPROVED;
				if (isAwardedForThisItem) {
					return (
						<span className='text-sm text-muted-foreground/60'>
							Not needed — awarded
						</span>
					);
				}
				const sentAt = supplier.lastReminderSentAt;
				return (
					<span className='text-sm text-muted-foreground'>
						{sentAt ? formatDateTime(sentAt) : 'Not sent'}
					</span>
				);
			},
		},
	];
}
