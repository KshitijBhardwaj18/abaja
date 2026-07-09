'use client';

import type { CreatePurchaseOrderInput, ImportDocumentItem } from '@repo/types';
import { Input } from '@repo/ui/components/input';
import { formatCurrency } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';
import { ImportDocumentSelector } from '@/components/shared/import-document-selector';

type LineItem = CreatePurchaseOrderInput['lineItems'][number];

interface PoLineItemColumnOptions {
	onUpdate: (index: number, field: string, value: string | number) => void;
	itemOptions: SearchableSelectOption[];
	currency?: string;
	uoms?: string[];
	importDocuments?: ImportDocumentItem[];
	onLinkImportDocument?: (
		index: number,
		importDocumentId: string | null
	) => void;
}

export function getPoLineItemColumns({
	onUpdate,
	itemOptions,
	currency,
	uoms = [],
	importDocuments = [],
	onLinkImportDocument,
}: PoLineItemColumnOptions): ColumnDef<LineItem>[] {
	return [
		{
			id: 'srNo',
			header: 'SR',
			size: 50,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>{row.original.srNo}</span>
			),
		},
		{
			id: 'productName',
			header: 'Product',
			size: 300,
			cell: ({ row }) => (
				<div className='space-y-1'>
					<Input
						value={row.original.productName}
						onChange={(e) => onUpdate(row.index, 'productName', e.target.value)}
					/>
					<div className='space-y-0.5'>
						<span className='text-xs text-muted-foreground'>HS Code</span>
						<div className='h-9 w-full rounded-md border border-input bg-muted/50 px-3 flex items-center'>
							<span className='text-sm text-muted-foreground'>
								{row.original.hsCode || '—'}
							</span>
						</div>
					</div>
					<SearchableSelect
						options={itemOptions}
						value={row.original.itemId ?? ''}
						onChange={(v) => onUpdate(row.index, 'itemId', v)}
						placeholder='For finished product...'
						searchPlaceholder='Search items...'
						size='sm'
					/>
					<ImportDocumentSelector
						documents={importDocuments}
						value={row.original.importDocumentId ?? null}
						onChange={(v) => onLinkImportDocument?.(row.index, v)}
						hsCode={row.original.hsCode}
					/>
				</div>
			),
		},
		{
			id: 'needByDate',
			header: 'Need by',
			size: 120,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>
					{row.original.needByDate || '—'}
				</span>
			),
		},
		{
			id: 'quantity',
			header: () => <span className='text-right block'>Qty</span>,
			size: 100,
			cell: ({ row }) => (
				<Input
					type='number'
					min={0}
					value={row.original.quantity}
					onChange={(e) =>
						onUpdate(
							row.index,
							'quantity',
							Math.max(0, Number.parseFloat(e.target.value) || 0)
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'uom',
			header: 'UOM',
			size: 80,
			cell: ({ row }) => (
				<span className='text-muted-foreground text-sm'>
					{uoms[row.index] || '—'}
				</span>
			),
		},
		{
			id: 'unitRate',
			header: () => <span className='text-right block'>Unit rate</span>,
			size: 120,
			cell: ({ row }) => (
				<Input
					type='number'
					step='0.001'
					min={0}
					value={row.original.unitRate}
					onChange={(e) =>
						onUpdate(
							row.index,
							'unitRate',
							Math.max(0, Number.parseFloat(e.target.value) || 0)
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'vatPct',
			header: () => <span className='text-right block'>VAT %</span>,
			size: 80,
			cell: ({ row }) => (
				<Input
					type='number'
					min={0}
					max={100}
					value={row.original.vatPct ?? 0}
					onChange={(e) =>
						onUpdate(
							row.index,
							'vatPct',
							Math.min(100, Math.max(0, Number.parseFloat(e.target.value) || 0))
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'lineTotal',
			header: () => <span className='text-right block'>Total</span>,
			size: 130,
			cell: ({ row }) => (
				<span className='text-right block font-medium'>
					{formatCurrency(row.original.lineTotal, currency)}
				</span>
			),
		},
	];
}
