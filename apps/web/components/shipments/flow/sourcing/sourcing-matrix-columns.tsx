'use client';

import { DEFAULT_CURRENCY } from '@repo/constants';
import type {
	FreightRfqCargoItemType,
	FreightRfqSupplierType,
} from '@repo/types';
import type { ColumnDef } from '@tanstack/react-table';
import { Check, X } from 'lucide-react';

export function getSourcingMatrixColumns(
	suppliers: FreightRfqSupplierType[],
	onRemove: (freightRequestSupplierId: string) => void
): ColumnDef<FreightRfqCargoItemType>[] {
	const cargoCol: ColumnDef<FreightRfqCargoItemType> = {
		id: 'cargoItem',
		header: 'Cargo item',
		size: 260,
		cell: ({ row }) => {
			const item = row.original;
			const hsCode = item.poLineItem?.hsCode ?? item.hsCode;
			const weight =
				item.grossWeightKg != null
					? `${Number(item.grossWeightKg).toLocaleString()} kg`
					: null;
			return (
				<div>
					<p className='font-medium text-sm'>{item.description}</p>
					<p className='text-xs text-muted-foreground mt-0.5'>
						{Number(item.quantity).toLocaleString()} {item.uom ?? ''}
						{weight ? ` · ${weight}` : ''}
						{hsCode ? ` · HS ${hsCode}` : ''}
					</p>
				</div>
			);
		},
	};

	const supplierCols: ColumnDef<FreightRfqCargoItemType>[] = suppliers.map(
		(s) => {
			const isSent = s.selectionStatus !== 'DRAFT';
			const isDraft = s.selectionStatus === 'DRAFT';
			const total = s.quotedTotal != null ? Number(s.quotedTotal) : null;

			return {
				id: `supplier-${s.id}`,
				size: 180,
				header: () => (
					<div className='flex items-center gap-2'>
						<div className='flex-1 min-w-0'>
							<p className='truncate'>{s.supplier.name}</p>
							<p
								className={`text-[11px] font-normal mt-0.5 ${isSent ? 'text-green-600' : 'text-muted-foreground'}`}
							>
								{isSent ? 'Sent' : 'Not sent'}
							</p>
						</div>
						{isDraft && (
							<button
								type='button'
								className='text-muted-foreground hover:text-destructive transition-colors shrink-0'
								onClick={() => onRemove(s.id)}
							>
								<X className='size-3.5' />
							</button>
						)}
					</div>
				),
				cell: () => (
					<div className='flex items-center'>
						<Check className='size-4 text-muted-foreground' />
					</div>
				),
				footer: () => (
					<span className='text-xs text-muted-foreground'>
						{total != null
							? `${s.currency ?? DEFAULT_CURRENCY} ${total.toLocaleString()}`
							: 'Awaiting'}
					</span>
				),
			};
		}
	);

	return [cargoCol, ...supplierCols];
}
