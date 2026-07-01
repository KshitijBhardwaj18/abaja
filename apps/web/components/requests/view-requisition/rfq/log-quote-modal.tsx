'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogQuoteSchema } from '@repo/schemas';
import type {
	LogQuoteFormValues,
	LogQuotePayload,
	RfqLineItemType,
	RfqSupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useCurrenciesQuery } from '@/queries';
import { QuoteLineCard } from './quote-line-card';

const QUALIFICATIONS = [
	'ISO 9001',
	'ISO 22000',
	'FSSC 22000',
	'HALAL',
	'GMP',
	'HACCP',
] as const;

interface LogQuoteModalProps {
	open: boolean;
	rfqSupplier: RfqSupplierType | null;
	lineItems: RfqLineItemType[];
	isPending: boolean;
	onSubmit: (data: LogQuotePayload) => void;
	onClose: () => void;
}

export function LogQuoteModal({
	open,
	rfqSupplier,
	lineItems,
	isPending,
	onSubmit,
	onClose,
}: LogQuoteModalProps) {
	const { data: currencies = [] } = useCurrenciesQuery();

	const form = useForm<LogQuoteFormValues>({
		resolver: zodResolver(LogQuoteSchema),
		defaultValues: {
			currency: 'OMR',
			quoteValidUntil: '',
			discountPct: undefined,
			remarks: '',
			qualifications: [],
			lines: lineItems.map((l) => ({
				rfqLineId: l.id,
				unitPrice: 0,
				taxPct: undefined,
				leadTimeDays: undefined,
				paymentTerms: undefined,
			})),
		},
	});

	useEffect(() => {
		if (!rfqSupplier) return;
		form.reset({
			currency: rfqSupplier.currency ?? 'OMR',
			quoteValidUntil: rfqSupplier.quoteValidUntil
				? (new Date(rfqSupplier.quoteValidUntil).toISOString().split('T')[0] ??
					'')
				: '',
			discountPct:
				rfqSupplier.discountPct != null
					? Number(rfqSupplier.discountPct)
					: undefined,
			remarks: rfqSupplier.remarks ?? '',
			qualifications: rfqSupplier.qualifications ?? [],
			lines: lineItems.map((l) => {
				const existing = rfqSupplier.rfqSupplierItems.find(
					(i) => i.rfqLineId === l.id
				);
				return {
					rfqLineId: l.id,
					unitPrice:
						existing?.unitPrice != null ? Number(existing.unitPrice) : 0,
					taxPct:
						existing?.taxPct != null ? Number(existing.taxPct) : undefined,
					leadTimeDays: existing?.leadTimeDays ?? undefined,
					paymentTerms: existing?.paymentTerms ?? undefined,
				};
			}),
		});
	}, [rfqSupplier, lineItems, form.reset]);

	const currency = useWatch({ control: form.control, name: 'currency' });
	const lines = useWatch({ control: form.control, name: 'lines' });

	const qtyMap = new Map(
		lineItems.map((l) => [l.id, Number(l.item.quantity ?? 1)])
	);
	const quoteTotalExclTax = lines.reduce((sum, line) => {
		return sum + (line.unitPrice ?? 0) * (qtyMap.get(line.rfqLineId) ?? 1);
	}, 0);

	function handleSubmit(values: LogQuoteFormValues) {
		onSubmit({
			...values,
			quoteValidUntil: new Date(values.quoteValidUntil).toISOString(),
		});
	}

	return (
		<Dialog open={open} onOpenChange={(v) => !v && onClose()}>
			<DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
				<DialogHeader>
					<DialogTitle>
						{rfqSupplier?.selectionStatus === 'RESPONDED'
							? 'Edit quote'
							: 'Log quote'}{' '}
						— {rfqSupplier?.supplier.name}
					</DialogTitle>
				</DialogHeader>

				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className='space-y-5'
					>
						{/* Header fields */}
						<div className='grid grid-cols-3 gap-4 items-start'>
							<FormField
								control={form.control}
								name='currency'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Currency</FormLabel>
										<FormControl>
											<SearchableSelect
												options={currencies.map((c) => ({
													value: c.isoCode,
													label: c.isoCode,
												}))}
												value={field.value}
												onChange={field.onChange}
												placeholder='Select currency'
												searchPlaceholder='Search currency...'
												emptyMessage='No currency found.'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name='quoteValidUntil'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Valid until</FormLabel>
										<FormControl>
											<DatePicker
												value={field.value}
												onChange={(v) => field.onChange(v ?? '')}
												placeholder='Select date'
												minDate={new Date()}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name='discountPct'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Quote discount %</FormLabel>
										<FormControl>
											<Input
												type='number'
												min={0}
												max={100}
												value={field.value ?? ''}
												onChange={(e) =>
													field.onChange(
														e.target.value === ''
															? undefined
															: Number(e.target.value)
													)
												}
												placeholder='0'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Per-item quote cards */}
						<div className='space-y-3'>
							<p className='text-sm font-semibold'>
								Per-item quote ({currency})
							</p>
							{lineItems.map((line, idx) => (
								<QuoteLineCard
									key={line.id}
									line={line}
									idx={idx}
									control={form.control}
									unitPrice={lines[idx]?.unitPrice ?? 0}
									taxPct={lines[idx]?.taxPct ?? 0}
									currency={currency}
								/>
							))}
						</div>

						{/* Quote total */}
						<div className='flex justify-between pt-2 border-t border-border'>
							<p className='text-sm font-semibold'>Quote total · excl. tax</p>
							<p className='text-sm font-semibold'>
								{currency} {quoteTotalExclTax.toFixed(3)}
							</p>
						</div>

						{/* Qualifications covered */}
						<FormField
							control={form.control}
							name='qualifications'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Qualifications covered</FormLabel>
									<FormControl>
										<div className='flex flex-wrap gap-x-5 gap-y-2'>
											{QUALIFICATIONS.map((q) => {
												const checked = (field.value ?? []).includes(q);
												return (
													<div key={q} className='flex items-center gap-2'>
														<Checkbox
															id={`qual-${q}`}
															checked={checked}
															onCheckedChange={() => {
																const current = field.value ?? [];
																field.onChange(
																	checked
																		? current.filter((x) => x !== q)
																		: [...current, q]
																);
															}}
														/>
														<label
															htmlFor={`qual-${q}`}
															className='text-sm cursor-pointer'
														>
															{q}
														</label>
													</div>
												);
											})}
										</div>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Remarks */}
						<FormField
							control={form.control}
							name='remarks'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Remarks</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											placeholder='Optional notes for this quote'
											className='resize-none'
											rows={3}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<DialogFooter className='mt-2'>
							<Button
								variant='outline'
								type='button'
								onClick={onClose}
								disabled={isPending}
							>
								Cancel
							</Button>
							<Button
								type='submit'
								disabled={
									isPending ||
									lines.every((l) => !l.unitPrice || Number(l.unitPrice) <= 0)
								}
							>
								{isPending ? 'Saving…' : 'Save quote'}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
