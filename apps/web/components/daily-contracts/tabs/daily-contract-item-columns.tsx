'use client';

import type { DailyContractItemType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { formatCurrency } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Truck } from 'lucide-react';

function toOmr(item: DailyContractItemType, amount: number) {
	const currency = item.currency ?? 'OMR';
	if (currency === 'OMR') return amount;
	const rate = Number(item.exchangeRate) || 0;
	return amount * rate;
}

export function getDailyContractItemColumns(
	onViewVehicles: (item: DailyContractItemType) => void
): ColumnDef<DailyContractItemType>[] {
	return [
		{
			id: 'srNo',
			header: 'SR No',
			size: 60,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>{row.index + 1}</span>
			),
		},
		{
			id: 'item',
			header: 'Item',
			cell: ({ row }) => (
				<div>
					<p className='font-medium text-sm'>
						{row.original.item?.name ?? '—'}
					</p>
					<p className='text-xs text-muted-foreground'>
						{row.original.item?.code ?? ''}
					</p>
				</div>
			),
		},
		{
			id: 'purchaseType',
			header: 'Type',
			size: 90,
			cell: ({ row }) => (
				<Badge variant='outline' className='text-xs font-normal'>
					{row.original.purchaseType === 'IMPORT' ? 'Import' : 'Local'}
				</Badge>
			),
		},
		{
			id: 'quantity',
			header: 'Qty / UOM',
			size: 120,
			cell: ({ row }) => (
				<span className='text-sm'>
					{Number(row.original.quantity).toLocaleString()} {row.original.uom}
				</span>
			),
		},
		{
			id: 'vat',
			header: 'VAT',
			size: 70,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>
					{Number(row.original.vat)}%
				</span>
			),
		},
		{
			id: 'unitPrice',
			header: () => <span className=' block'>Rate (OMR)</span>,
			size: 130,
			cell: ({ row }) => {
				const rateOmr = toOmr(row.original, Number(row.original.unitPrice));
				return (
					<span className='text-sm tabular-nums  block'>
						{formatCurrency(rateOmr)}
					</span>
				);
			},
		},
		{
			id: 'totalPrice',
			header: () => <span className=' block'>Total (OMR)</span>,
			size: 140,
			cell: ({ row }) => {
				const totalOmr = toOmr(row.original, Number(row.original.totalPrice));
				return (
					<span className='text-sm font-semibold tabular-nums  block'>
						{formatCurrency(totalOmr)}
					</span>
				);
			},
			footer: ({ table }) => {
				const items = table.options.data;
				const total = items.reduce(
					(sum, item) => sum + toOmr(item, Number(item.totalPrice)),
					0
				);
				return (
					<div className='text-right'>
						<span className='block text-sm font-semibold tabular-nums text-emerald-600'>
							{formatCurrency(total)}
						</span>
						<span className='block text-xs text-muted-foreground whitespace-nowrap'>
							Total (incl. VAT)
						</span>
					</div>
				);
			},
		},
		{
			id: 'vehicleInfo',
			header: '',
			size: 50,
			cell: ({ row }) => {
				const count = row.original.vehicles?.length ?? 0;
				if (count === 0) return null;
				return (
					<Button
						variant='ghost'
						size='icon'
						className='size-7'
						onClick={(e) => {
							e.stopPropagation();
							onViewVehicles(row.original);
						}}
					>
						<Truck className='size-4 text-muted-foreground' />
						<span className='sr-only'>{count} vehicle(s)</span>
					</Button>
				);
			},
		},
	];
}

export { toOmr };
