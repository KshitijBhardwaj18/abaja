'use client';

import type { CreatePurchaseOrderInput, PurchaseOrderType } from '@repo/types';
import { Input } from '@repo/ui/components/input';
import { formatCurrency } from '@repo/utils';
import { useCallback, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { PaginatedTable } from '@/components/paginated-table';
import { useAllItemsQuery } from '@/queries';
import { useAllImportDocumentsQuery } from '@/queries/import-documents.query';
import { getPoLineItemColumns } from './po-line-items-columns';

interface PoLineItemsSectionProps {
	form: UseFormReturn<CreatePurchaseOrderInput>;
	po: PurchaseOrderType;
}

export function PoLineItemsSection({ form, po }: PoLineItemsSectionProps) {
	const watchedItems = form.watch('lineItems');
	const lineItems = (watchedItems ??
		[]) as CreatePurchaseOrderInput['lineItems'];
	const discountPct = (form.watch('supplierDiscountPercentage') ?? 0) as number;
	const currency = (form.watch('currency') ?? 'OMR') as string;

	const { data: items = [] } = useAllItemsQuery({});
	const itemOptions = useMemo(
		() =>
			items.map((item) => ({
				label: `${item.name} \u2013 ${item.code}`,
				value: item.id,
			})),
		[items]
	);

	const { data: importDocuments = [] } = useAllImportDocumentsQuery();

	const { subtotal, vatTotal, grandTotal } = useMemo(() => {
		let sub = 0;
		let vat = 0;
		for (const item of lineItems) {
			const lineBase = item.quantity * item.unitRate;
			const discounted = lineBase * (1 - discountPct / 100);
			const lineVat = discounted * ((item.vatPct ?? 0) / 100);
			sub += discounted;
			vat += lineVat;
		}
		return { subtotal: sub, vatTotal: vat, grandTotal: sub + vat };
	}, [lineItems, discountPct]);

	useMemo(() => {
		form.setValue('subtotal', subtotal);
		form.setValue('vatAmount', vatTotal);
		form.setValue('totalAmount', grandTotal);
	}, [subtotal, vatTotal, grandTotal, form]);

	const updateLineItem = useCallback(
		(index: number, field: string, value: string | number | null) => {
			const items = form.getValues(
				'lineItems'
			) as CreatePurchaseOrderInput['lineItems'];
			const item = { ...items[index], [field]: value };

			const qty = item.quantity ?? 0;
			const rate = item.unitRate ?? 0;
			const base = qty * rate;
			const discounted = base * (1 - discountPct / 100);
			item.lineTotal = discounted * (1 + (item.vatPct ?? 0) / 100);

			const updated = [...items] as CreatePurchaseOrderInput['lineItems'];
			updated[index] = item as CreatePurchaseOrderInput['lineItems'][number];
			form.setValue('lineItems', updated, { shouldDirty: true });
		},
		[form, discountPct]
	);

	const uoms = useMemo(
		() => po.polines.map((l) => l.requisitionLine?.uom ?? ''),
		[po.polines]
	);

	const columns = useMemo(
		() =>
			getPoLineItemColumns({
				onUpdate: updateLineItem,
				itemOptions,
				currency,
				uoms,
				importDocuments,
				onLinkImportDocument: (index, importDocumentId) =>
					updateLineItem(index, 'importDocumentId', importDocumentId),
			}),
		[updateLineItem, itemOptions, currency, uoms, importDocuments]
	);

	return (
		<div className='space-y-4'>
			<PaginatedTable
				data={lineItems}
				columns={columns}
				isLoading={false}
				page={1}
				totalCount={lineItems.length}
				pageSize={lineItems.length || 10}
				onPageChange={() => {}}
				emptyMessage='No line items.'
				stickyLastColumn={false}
				hidePagination
				cellClassName='align-top'
				toolbar={
					<div className='px-4 py-3 border-b border-border/60'>
						<p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
							Line Items
						</p>
						<p className='text-xs text-muted-foreground mt-0.5'>
							Capture the finished product each line feeds, per item (internal
							&mdash; not printed).
						</p>
					</div>
				}
			/>

			{/* Totals */}
			<div className='flex justify-end'>
				<div className='border border-border rounded-lg p-3 space-y-1 min-w-[280px]'>
					<div className='flex justify-between text-sm text-muted-foreground'>
						<span>Subtotal</span>
						<span>{formatCurrency(subtotal, currency)}</span>
					</div>
					<div className='flex justify-between text-sm text-muted-foreground'>
						<span>VAT</span>
						<span>{formatCurrency(vatTotal, currency)}</span>
					</div>
					<div className='flex justify-between text-sm font-semibold pt-1 border-t border-border'>
						<span>Total ({currency})</span>
						<span>{formatCurrency(grandTotal, currency)}</span>
					</div>
				</div>
			</div>

			{/* Discount */}
			<div className='max-w-xs'>
				<label htmlFor='discount-pct' className='text-sm font-medium'>
					Discount before VAT (%)
				</label>
				<Input
					id='discount-pct'
					type='number'
					min={0}
					max={100}
					value={discountPct}
					onChange={(e) =>
						form.setValue(
							'supplierDiscountPercentage',
							Number.parseFloat(e.target.value) || 0,
							{ shouldDirty: true }
						)
					}
					className='mt-1.5'
				/>
			</div>
		</div>
	);
}
