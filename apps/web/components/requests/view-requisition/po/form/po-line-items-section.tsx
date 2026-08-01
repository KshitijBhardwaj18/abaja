'use client';

import type { CreatePurchaseOrderInput, PurchaseOrderType } from '@repo/types';
import { Input } from '@repo/ui/components/input';
import { formatCurrency } from '@repo/utils';
import { useCallback, useEffect, useMemo } from 'react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import { PaginatedTable } from '@/components/paginated-table';
import { AddedCostsEditor } from '@/components/requests/added-costs-editor';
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
	const rateToOmanRial = form.watch('rateToOmanRial');

	const { data: items = [] } = useAllItemsQuery({});
	const itemOptions = useMemo(
		() =>
			items.map((item) => ({
				label: `${item.name} - ${item.code}`,
				value: item.id,
			})),
		[items]
	);

	const { data: importDocuments = [] } = useAllImportDocumentsQuery();

	const {
		fields: chargeFields,
		append: appendCharge,
		remove: removeCharge,
	} = useFieldArray({ control: form.control, name: 'additionalCharges' });
	const watchedCharges = form.watch('additionalCharges') ?? [];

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
		// Named extra costs (freight, packing, legalisation, etc.) sit on top of
		// subtotal + VAT - flat amounts, not subject to discount or VAT.
		const charges = watchedCharges.reduce((sum, c) => sum + (c.amount || 0), 0);
		return {
			subtotal: sub,
			vatTotal: vat,
			grandTotal: sub + vat + charges,
		};
	}, [lineItems, discountPct, watchedCharges]);

	useEffect(() => {
		form.setValue('subtotal', subtotal);
		form.setValue('vatAmount', vatTotal);
		form.setValue('totalAmount', grandTotal);
	}, [subtotal, vatTotal, grandTotal, form]);

	const totalInRial =
		currency !== 'OMR' && rateToOmanRial ? grandTotal * rateToOmanRial : null;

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
							Capture the finished product each line feeds, per item (internal -
							not printed).
						</p>
					</div>
				}
			/>

			{/* Totals */}
			<div className='flex justify-end'>
				<div className='border border-border rounded-lg p-3 space-y-2 w-[320px]'>
					<div className='flex items-center justify-between text-sm text-muted-foreground'>
						<span>Subtotal</span>
						<span>{formatCurrency(subtotal, currency)}</span>
					</div>

					<div className='flex items-center justify-between gap-3 text-sm'>
						<label htmlFor='discount-pct' className='text-muted-foreground'>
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
							className='h-8 w-28 text-right'
						/>
					</div>

					<div className='flex items-center justify-between text-sm text-muted-foreground'>
						<span>VAT</span>
						<span>{formatCurrency(vatTotal, currency)}</span>
					</div>

					<div className='border-t border-border pt-2'>
						<AddedCostsEditor
							title='Additional charges'
							addButtonLabel='Add charge'
							fields={chargeFields}
							values={watchedCharges}
							onAdd={() =>
								appendCharge({
									srNo: chargeFields.length + 1,
									label: '',
									amount: 0,
								})
							}
							onRemove={removeCharge}
							onChangeLabel={(index, value) =>
								form.setValue(`additionalCharges.${index}.label`, value, {
									shouldDirty: true,
								})
							}
							onChangeAmount={(index, value) =>
								form.setValue(`additionalCharges.${index}.amount`, value, {
									shouldDirty: true,
								})
							}
						/>
					</div>

					<div className='flex items-center justify-between text-sm font-semibold pt-2 border-t border-border'>
						<span>Total ({currency})</span>
						<span>{formatCurrency(grandTotal, currency)}</span>
					</div>

					{currency !== 'OMR' && (
						<div className='rounded-md border border-dashed border-border p-2 space-y-1'>
							<div className='flex items-center justify-between text-xs text-muted-foreground'>
								<span>Exchange rate</span>
								<span>
									{rateToOmanRial
										? `1 ${currency} = ${rateToOmanRial} OMR`
										: 'Not set'}
								</span>
							</div>
							<div className='flex items-center justify-between text-sm font-semibold'>
								<span>Total (OMR)</span>
								<span>
									{totalInRial != null
										? formatCurrency(totalInRial, 'OMR')
										: '-'}
								</span>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
