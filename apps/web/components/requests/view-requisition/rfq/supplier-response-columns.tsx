import { AwardedStatusEnum } from '@repo/enums';
import type {
	RfqLineItemType,
	RfqSupplierStatus,
	RfqSupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { formatDateTime } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Check, Pencil } from 'lucide-react';
import { RFQ_SUPPLIER_STATUS_CONFIG } from '../../rfq-status-config';

export type SupplierAwardStatus =
	| AwardedStatusEnum.PENDING
	| AwardedStatusEnum.APPROVED
	| AwardedStatusEnum.REJECTED;

/**
 * Derive per-supplier award status from line items.
 * rewardedSupplierId → RfqSupplier.id.
 * Priority: APPROVED wins over any other status.
 */
export function buildAwardMap(
	lineItems: RfqLineItemType[]
): Map<string, SupplierAwardStatus> {
	const map = new Map<string, SupplierAwardStatus>();
	for (const line of lineItems) {
		if (!line.rewardedSupplierId) continue;
		if (
			line.awardedStatus !== AwardedStatusEnum.PENDING &&
			line.awardedStatus !== AwardedStatusEnum.APPROVED
		)
			continue;
		const status = line.awardedStatus as SupplierAwardStatus;
		const existing = map.get(line.rewardedSupplierId);
		if (
			!existing ||
			(status === AwardedStatusEnum.APPROVED &&
				existing !== AwardedStatusEnum.APPROVED)
		) {
			map.set(line.rewardedSupplierId, status);
		}
	}
	return map;
}

/**
 * Column definitions are stable — they close over `onLogQuote` and `awardMap`.
 * Recompute only when awardMap or onLogQuote changes (via useMemo in parent).
 */
export function getSupplierResponseColumns(
	onLogQuote: (rfqSupplier: RfqSupplierType) => void,
	awardMap: Map<string, SupplierAwardStatus>,
	lineItems: RfqLineItemType[],
	isReadOnly = false
): ColumnDef<RfqSupplierType>[] {
	return [
		{
			id: 'supplier',
			header: 'Supplier',
			cell: ({ row }) => (
				<p className='text-sm font-semibold'>{row.original.supplier.name}</p>
			),
		},
		{
			id: 'status',
			header: 'Status',
			size: 140,
			cell: ({ row }) => {
				const awardStatus = awardMap.get(row.original.id);

				if (awardStatus === 'APPROVED') {
					return (
						<div className='flex items-center gap-1.5'>
							<span className='inline-block size-2 rounded-full bg-green-500' />
							<span className='text-sm font-medium text-green-700'>
								Awarded
							</span>
						</div>
					);
				}

				if (awardStatus === 'PENDING') {
					return (
						<div className='flex items-center gap-1.5'>
							<span className='inline-block size-2 rounded-full bg-amber-400' />
							<span className='text-sm text-amber-700'>Awaiting PH</span>
						</div>
					);
				}

				const status =
					RFQ_SUPPLIER_STATUS_CONFIG[
						(row.original.selectionStatus ?? 'INVITED') as RfqSupplierStatus
					] ?? RFQ_SUPPLIER_STATUS_CONFIG.INVITED;
				return (
					<div className='flex items-center gap-1.5'>
						<span
							className={`inline-block size-2 rounded-full ${status.color}`}
						/>
						<span className='text-sm'>{status.label}</span>
					</div>
				);
			},
		},
		{
			id: 'responded',
			header: 'Responded',
			size: 110,
			cell: ({ row }) => {
				const quoted = row.original.rfqSupplierItems.filter(
					(i) => i.unitPrice != null && Number(i.unitPrice) > 0
				).length;
				return (
					<span className='text-sm tabular-nums'>
						{quoted}/{row.original.rfqSupplierItems.length}
					</span>
				);
			},
		},
		{
			id: 'lastActivity',
			header: 'Last activity',
			size: 160,
			cell: ({ row }) => {
				const ts =
					row.original.respondedAt ??
					row.original.updatedAt ??
					row.original.createdAt;
				return (
					<span className='text-sm text-muted-foreground'>
						{ts ? formatDateTime(ts) : '—'}
					</span>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 120,
			cell: ({ row }) => {
				const supplierId = row.original.id;
				const supplierLineIds = new Set(
					row.original.rfqSupplierItems.map((si) => si.rfqLineId)
				);
				const supplierLines = lineItems.filter((l) =>
					supplierLineIds.has(l.id)
				);
				const allApproved =
					supplierLines.length > 0 &&
					supplierLines.every(
						(l) =>
							l.rewardedSupplierId === supplierId &&
							l.awardedStatus === AwardedStatusEnum.APPROVED
					);

				if (allApproved) {
					return (
						<span className='inline-flex items-center gap-1 text-xs font-semibold text-green-700'>
							<Check className='size-3.5' /> Awarded
						</span>
					);
				}

				const hasQuote = row.original.selectionStatus === 'RESPONDED';
				if (isReadOnly) return null;
				return (
					<Button
						variant='ghost'
						size='sm'
						className='h-7 gap-1.5 text-muted-foreground'
						onClick={() => onLogQuote(row.original)}
					>
						<Pencil className='size-3.5' />
						{hasQuote ? 'Edit quote' : 'Log quote'}
					</Button>
				);
			},
		},
	];
}
