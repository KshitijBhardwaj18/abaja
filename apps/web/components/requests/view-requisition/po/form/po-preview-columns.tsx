import { formatCurrency } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';

interface PreviewLineItem {
	productName: string;
	quantity: number;
	uom: string;
	unitRate: number;
	lineTotal: number;
}

export function getPreviewLineItemColumns(): ColumnDef<PreviewLineItem>[] {
	return [
		{
			id: 'description',
			header: 'Description',
			cell: ({ row }) => (
				<span className='text-sm'>{row.original.productName}</span>
			),
		},
		{
			id: 'qty',
			header: () => <span className='text-right block'>Qty</span>,
			size: 80,
			cell: ({ row }) => (
				<span className='text-right block text-sm'>
					{row.original.quantity}
				</span>
			),
		},
		{
			id: 'uom',
			header: 'UOM',
			size: 80,
			cell: ({ row }) => (
				<span className='text-sm text-muted-foreground'>
					{row.original.uom}
				</span>
			),
		},
		{
			id: 'unitPrice',
			header: () => <span className='text-right block'>Unit price</span>,
			size: 140,
			cell: ({ row }) => (
				<span className='text-right block text-sm'>
					{formatCurrency(row.original.unitRate)}
				</span>
			),
		},
		{
			id: 'lineTotal',
			header: () => <span className='text-right block'>Line total</span>,
			size: 140,
			cell: ({ row }) => (
				<span className='text-right block text-sm font-medium'>
					{formatCurrency(row.original.lineTotal)}
				</span>
			),
		},
	];
}
