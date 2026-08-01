'use client';

import { POStatusEnum } from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { formatCurrency } from '@repo/utils';
import { X } from 'lucide-react';
import { STATUS_DISPLAY } from './po-status-config';

interface FinalVendorCardProps {
	po: PurchaseOrderType;
	isSelected?: boolean;
	onViewManage?: () => void;
}

function PoLineRow({
	line,
	currency,
}: {
	line: PurchaseOrderType['polines'][number];
	currency: string | undefined;
}) {
	const qty = Number(line.quantity) || 0;
	const price = Number(line.unitRate) || 0;
	const total = qty * price;

	return (
		<div className='py-2.5 flex items-start justify-between gap-2'>
			<div className='flex-1 min-w-0'>
				<p className='text-xs font-medium line-clamp-1'>{line.productName}</p>
				<p className='text-xs text-muted-foreground'>
					{qty} {line.requisitionLine?.uom}
					{price > 0 && ` × ${formatCurrency(price, currency)}`}
				</p>
			</div>
			{total > 0 && (
				<p className='text-xs font-medium shrink-0'>
					{formatCurrency(total, currency)}
				</p>
			)}
		</div>
	);
}

export function FinalVendorCard({
	po,
	isSelected,
	onViewManage,
}: FinalVendorCardProps) {
	const statusConfig = STATUS_DISPLAY[po.status as POStatusEnum] ?? {
		label: 'Unknown',
		color: 'bg-gray-400',
	};

	const currency = po.currency ?? undefined;

	const subtotal = Number(po.subtotal) || 0;

	return (
		<Card
			className={`w-[380px] shrink-0 flex flex-col rounded-xl p-4 gap-0 shadow-none cursor-pointer transition-all border ${
				isSelected ? 'ring-2 ring-primary bg-primary/5' : 'hover:bg-muted/40'
			}`}
			onClick={onViewManage}
		>
			{/* Header */}
			<div className='flex items-start justify-between gap-2 pb-3'>
				<div className='flex flex-col min-w-0'>
					<p className='text-sm font-semibold truncate'>{po.toSupplier}</p>
					{po.poNumber && (
						<p className='text-xs text-muted-foreground'>{po.poNumber}</p>
					)}
				</div>
				<div className='flex items-center gap-1 shrink-0 mt-0.5'>
					<span
						className={`inline-block size-1.5 rounded-full ${statusConfig.color}`}
					/>
					<span className='text-xs text-muted-foreground'>
						{statusConfig.label}
					</span>
				</div>
			</div>

			{/* Divider */}
			<div className='border-t border-border' />

			{/* Items - scrollable if more than 2 */}
			{po.polines.length > 0 && (
				<div className='flex flex-col max-h-[130px] overflow-y-auto min-h-0 scrollbar-hide'>
					{po.polines.map((line) => (
						<PoLineRow key={line.id} line={line} currency={currency} />
					))}
				</div>
			)}

			{/* Subtotal + View button */}
			<div className='flex items-center justify-between pt-3 border-t border-border mt-0'>
				<div>
					<p className='text-xs text-muted-foreground'>Subtotal</p>
					<p className='text-sm font-semibold'>
						{subtotal > 0 ? formatCurrency(subtotal, currency) : '-'}
					</p>
				</div>
				<Button
					variant='outline'
					size='sm'
					onClick={(e) => {
						e.stopPropagation();
						onViewManage?.();
					}}
				>
					{isSelected ? (
						<>
							<X className='size-3.5 mr-1' />
							Close
						</>
					) : (
						'Open'
					)}
				</Button>
			</div>
		</Card>
	);
}
