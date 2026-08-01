'use client';

import { FREIGHT_PO_STATUS_CONFIG } from '@repo/constants';
import type { FreightPoType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { X } from 'lucide-react';

interface FreightPoCardProps {
	po: FreightPoType;
	isSelected?: boolean;
	onSelect?: () => void;
	onRemove?: () => void;
}

export function FreightPoCard({
	po,
	isSelected,
	onSelect,
	onRemove,
}: FreightPoCardProps) {
	const statusConfig = FREIGHT_PO_STATUS_CONFIG[po.status] ?? {
		label: 'Unknown',
		color: 'bg-gray-400',
	};

	const supplierName = po.freightSupplier?.supplier?.name ?? '—';
	const itemCount = po.items?.length ?? 0;

	return (
		<Card
			className={`w-[340px] shrink-0 flex flex-col rounded-xl p-4 gap-0 shadow-none cursor-pointer transition-all border ${
				isSelected ? 'ring-2 ring-primary bg-primary/5' : 'hover:bg-muted/40'
			}`}
			onClick={onSelect}
		>
			<div className='flex items-start justify-between gap-2'>
				<div className='flex flex-col min-w-0'>
					<p className='text-sm font-semibold truncate'>{supplierName}</p>
					<p className='text-xs text-muted-foreground font-mono'>
						{po.poNumber}
					</p>
				</div>
				<div className='flex items-center gap-1.5 shrink-0 mt-0.5'>
					{po.status === 'CANCELLED' && onRemove && (
						<button
							type='button'
							className='text-muted-foreground hover:text-destructive transition-colors shrink-0'
							onClick={(e) => {
								e.stopPropagation();
								onRemove();
							}}
							aria-label={`Remove ${po.poNumber}`}
						>
							<X className='size-3.5' />
						</button>
					)}
					<span
						className={`inline-block size-2 rounded-full ${statusConfig.color}`}
					/>
					<span className='text-xs text-muted-foreground'>
						{statusConfig.label}
					</span>
				</div>
			</div>

			<p className='text-xs text-muted-foreground mt-2'>
				{itemCount} {itemCount === 1 ? 'item' : 'items'}
			</p>

			<div className='border-t border-border mt-3 pt-3 flex items-end justify-between'>
				<div>
					<p className='text-xs text-muted-foreground'>Total</p>
					<p className='text-sm font-bold'>RO 0.000</p>
				</div>
				<Button
					variant='outline'
					size='sm'
					onClick={(e) => {
						e.stopPropagation();
						onSelect?.();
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
