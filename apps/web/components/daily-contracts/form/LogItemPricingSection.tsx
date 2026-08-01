'use client';

import { VAT_OPTIONS } from '@repo/constants';
import type { LogDailyContractItemInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Calculator } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useCurrenciesQuery } from '@/queries';

const vatOptions = VAT_OPTIONS.map((o) => ({ label: o.label, value: o.value }));

interface LogItemPricingSectionProps {
	form: UseFormReturn<LogDailyContractItemInput>;
	uomOptions: SearchableSelectOption[];
}

export function LogItemPricingSection({
	form,
	uomOptions,
}: LogItemPricingSectionProps) {
	const { data: currencies = [] } = useCurrenciesQuery();

	const currencyOptions = useMemo(
		() =>
			currencies.map((c) => ({
				label: `${c.isoCode} — ${c.currencyName}`,
				value: c.isoCode,
			})),
		[currencies]
	);

	const purchaseType = form.watch('purchaseType');
	const quantity = form.watch('quantity');
	const unitPrice = form.watch('unitPrice');
	const vat = form.watch('vat');
	const currency = form.watch('currency');
	const exchangeRate = form.watch('exchangeRate');

	const isImport = purchaseType === 'IMPORT';
	const currencyCode = isImport && currency ? currency : 'OMR';
	const showExchangeRate = isImport && currencyCode !== 'OMR';

	// Set default currency to OMR when switching to local
	useEffect(() => {
		if (!isImport) {
			form.setValue('currency', 'OMR');
			form.setValue('exchangeRate', undefined);
		}
	}, [isImport, form]);

	// Auto-calculate total price
	useEffect(() => {
		const q = Number(quantity) || 0;
		const up = Number(unitPrice) || 0;
		const v = Number(vat) || 0;
		const total = q * up * (1 + v / 100);
		form.setValue('totalPrice', Math.round(total * 1000) / 1000);
	}, [quantity, unitPrice, vat, form]);

	const unitPriceOmr = showExchangeRate
		? ((Number(unitPrice) || 0) * (Number(exchangeRate) || 0)).toFixed(3)
		: null;

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Calculator className='size-5 text-primary' />
					Quantity &amp; price
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Rate and quantity; VAT then the total price compute automatically.
				</p>
			</CardHeader>
			<CardContent className='p-5 space-y-4'>
				<div className='grid grid-cols-5 gap-4'>
					<FormField
						control={form.control}
						name='quantity'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Quantity <RequiredStar />
								</FormLabel>
								<FormControl>
									<Input
										type='number'
										step='1'
										min={0}
										placeholder='0'
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? 0
													: Number.parseInt(e.target.value, 10)
											)
										}
										onBlur={field.onBlur}
										name={field.name}
										ref={field.ref}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='uom'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									UOM <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={uomOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder='Unit'
										searchPlaceholder='Search...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='unitPrice'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Unit price ({currencyCode}) <RequiredStar />
								</FormLabel>
								<FormControl>
									<Input
										type='number'
										step='0.001'
										min={0}
										placeholder='0.000'
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value === '' ? 0 : Number(e.target.value)
											)
										}
										onBlur={field.onBlur}
										name={field.name}
										ref={field.ref}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='vat'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									VAT <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={vatOptions}
										value={String(field.value ?? 0)}
										onChange={(val) => field.onChange(Number(val))}
										placeholder='Select VAT'
										searchPlaceholder='Search...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='totalPrice'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Total price ({currencyCode})</FormLabel>
								<FormControl>
									<Input
										type='number'
										readOnly
										disabled
										value={field.value ?? 0}
										placeholder='0.000'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				{isImport && (
					<div className='grid grid-cols-5 gap-4'>
						<FormField
							control={form.control}
							name='currency'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Currency</FormLabel>
									<FormControl>
										<SearchableSelect
											options={currencyOptions}
											value={field.value ?? ''}
											onChange={field.onChange}
											placeholder='Select currency'
											searchPlaceholder='Search currencies...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{showExchangeRate && (
							<>
								<FormField
									control={form.control}
									name='exchangeRate'
									render={({ field }) => (
										<FormItem>
											<FormLabel>Exchange rate</FormLabel>
											<FormControl>
												<Input
													type='number'
													step='0.000001'
													min={0}
													placeholder='0.000000'
													value={field.value ?? ''}
													onChange={(e) =>
														field.onChange(
															e.target.value === ''
																? undefined
																: Number(e.target.value)
														)
													}
													onBlur={field.onBlur}
													name={field.name}
													ref={field.ref}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								{unitPriceOmr !== null && (
									<div className='flex items-end pb-2'>
										<p className='text-sm text-muted-foreground'>
											= UNIT (OMR){' '}
											<span className='font-semibold'>{unitPriceOmr}</span>
										</p>
									</div>
								)}
							</>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
