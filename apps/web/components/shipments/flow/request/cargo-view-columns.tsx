import type { ShipmentCargoItem } from '@repo/types';
import type { ColumnDef } from '@tanstack/react-table';

export function getCargoViewColumns(): ColumnDef<ShipmentCargoItem>[] {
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
			accessorKey: 'description',
			header: 'Description',
			size: 300,
			cell: ({ row }) => row.original.description || '—',
		},
		{
			id: 'hsCode',
			header: 'HS code',
			size: 120,
			cell: ({ row }) => row.original.poLineItem?.hsCode || '—',
		},
		{
			accessorKey: 'quantity',
			header: () => <span className='flex'>Qty</span>,
			size: 140,
			cell: ({ row }) => {
				const qty = row.original.quantity;
				const uom = row.original.uom;
				if (qty == null) return <span className='block'>—</span>;
				return (
					<span className='block'>
						{Number(qty).toLocaleString()} {uom ?? ''}
					</span>
				);
			},
		},
		{
			accessorKey: 'packages',
			header: () => <span className='flex'>Packages</span>,
			size: 120,
			cell: ({ row }) => (
				<span className='block'>
					{row.original.packages != null
						? Number(row.original.packages).toLocaleString()
						: '—'}
				</span>
			),
		},
		{
			accessorKey: 'grossWeightKg',
			header: () => <span className='flex'>Gross wt (kg)</span>,
			size: 140,
			cell: ({ row }) => (
				<span className='block'>
					{row.original.grossWeightKg != null
						? Number(row.original.grossWeightKg).toLocaleString()
						: '—'}
				</span>
			),
		},
	];
}
