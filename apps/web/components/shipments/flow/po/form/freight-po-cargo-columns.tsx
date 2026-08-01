import type { FreightPoDetailType } from '@repo/types';
import type { ColumnDef } from '@tanstack/react-table';

type CargoItem = FreightPoDetailType['items'][number];

export function getFreightPoCargoColumns(): ColumnDef<CargoItem>[] {
	return [
		{
			id: 'description',
			header: 'Description',
			size: 280,
			cell: ({ row }) => row.original.freightRequestItem.description || '—',
		},
		{
			id: 'hsCode',
			header: 'HS code',
			size: 120,
			cell: ({ row }) =>
				row.original.freightRequestItem.poLineItem?.hsCode || '—',
		},
		{
			id: 'quantity',
			header: 'Qty',
			size: 140,
			cell: ({ row }) => {
				const ci = row.original.freightRequestItem;
				const qty = ci.quantity;
				if (qty == null) return '—';
				return `${Number(qty).toLocaleString()} ${ci.uom ?? ''}`.trim();
			},
		},
		{
			id: 'packages',
			header: 'Packages',
			size: 100,
			cell: ({ row }) => {
				const pkg = row.original.freightRequestItem.packages;
				return pkg != null ? Number(pkg).toLocaleString() : '—';
			},
		},
		{
			id: 'packageType',
			header: 'Package type',
			size: 120,
			cell: ({ row }) => row.original.freightRequestItem.packageType ?? '—',
		},
		{
			id: 'grossWeightKg',
			header: 'Gross wt (kg)',
			size: 120,
			cell: ({ row }) => {
				const wt = row.original.freightRequestItem.grossWeightKg;
				return wt != null ? Number(wt).toLocaleString() : '—';
			},
		},
	];
}
