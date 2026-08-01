'use client';

import { DEFAULT_CURRENCY } from '@repo/constants';
import { FreightRequestSupplierStatusEnum } from '@repo/enums/dist';
import type { FreightRfqSupplierType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatDateTime } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { ForwarderStatusChip } from './forwarder-status-chip';

export function getForwarderResponseColumns(
	awardedSupplierId?: string | null
): ColumnDef<FreightRfqSupplierType>[] {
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
			cell: ({ row }) => {
				const isAwarded =
					!!awardedSupplierId && awardedSupplierId === row.original.id;

				const shouldSelect =
					row.original.selectionStatus ===
						FreightRequestSupplierStatusEnum.INVITED ||
					row.original.selectionStatus ===
						FreightRequestSupplierStatusEnum.QUOTE_DRAFTED;

				return (
					<Checkbox
						checked={row.getIsSelected()}
						onCheckedChange={(value) => row.toggleSelected(!!value)}
						disabled={isAwarded || !shouldSelect}
						aria-label='Select row'
					/>
				);
			},
		},
		{
			id: 'forwarder',
			header: 'Forwarder',
			cell: ({ row }) => (
				<p className='text-sm font-semibold'>{row.original.supplier.name}</p>
			),
		},
		{
			id: 'status',
			header: 'Status',
			size: 140,
			cell: ({ row }) => (
				<ForwarderStatusChip
					status={row.original.selectionStatus}
					isAwarded={
						!!awardedSupplierId && awardedSupplierId === row.original.id
					}
				/>
			),
		},
		{
			id: 'transit',
			header: 'Transit',
			size: 100,
			cell: ({ row }) => (
				<span className='text-sm tabular-nums'>
					{row.original.transitDays != null
						? `${row.original.transitDays} days`
						: '-'}
				</span>
			),
		},
		{
			id: 'total',
			header: `Total (${DEFAULT_CURRENCY})`,
			size: 130,
			cell: ({ row }) => {
				const total = row.original.landedCost;
				if (total == null) {
					return <span className='text-sm text-muted-foreground'>-</span>;
				}
				return (
					<span className='text-sm font-medium tabular-nums'>
						{row.original.currency ?? DEFAULT_CURRENCY}{' '}
						{Number(total).toLocaleString()}
					</span>
				);
			},
		},
		{
			id: 'lastReminder',
			header: 'Last reminder sent',
			size: 160,
			cell: ({ row }) => {
				const d = row.original.lastReminderSentAt;
				if (!d) {
					return <span className='text-sm text-muted-foreground'>—</span>;
				}
				return (
					<span className='text-sm text-muted-foreground'>
						{formatDateTime(d)}
					</span>
				);
			},
		},
	];
}
