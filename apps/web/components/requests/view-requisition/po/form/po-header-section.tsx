'use client';

import type { CreatePurchaseOrderInput } from '@repo/types';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useCurrenciesQuery } from '@/queries';
import { LetterheadPicker } from './letterhead-picker';

interface PoHeaderSectionProps {
	form: UseFormReturn<CreatePurchaseOrderInput>;
}

export function PoHeaderSection({ form }: PoHeaderSectionProps) {
	const { data: currencies = [] } = useCurrenciesQuery();
	const selectedCurrency = form.watch('currency');

	const currencyOptions = useMemo(
		() =>
			currencies.map((c) => ({
				label: `${c.isoCode} \u2014 ${c.currencyName}`,
				value: c.isoCode,
			})),
		[currencies]
	);

	return (
		<div className='space-y-5'>
			<FormField
				control={form.control}
				name='letterheadOrganisationId'
				render={({ field }) => (
					<FormItem>
						<FormControl>
							<LetterheadPicker value={field.value} onChange={field.onChange} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className='grid grid-cols-2 gap-4 items-start'>
				<FormField
					control={form.control}
					name='poDate'
					render={({ field }) => (
						<FormItem>
							<FormLabel>PO date</FormLabel>
							<FormControl>
								<DatePicker
									value={field.value}
									onChange={(v) => field.onChange(v ?? '')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='requisitionNumber'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Requisition number</FormLabel>
							<FormControl>
								<Input {...field} disabled className='font-mono' />
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='isoDocumentRef'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Document reference (ISO)</FormLabel>
							<FormControl>
								<Input
									{...field}
									value={field.value ?? ''}
									placeholder='e.g. OCH/F/53'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='deliveryRequiredBy'
					render={({ field }) => (
						<FormItem>
							<FormLabel>
								Delivery required by <span className='text-red-500'>*</span>
							</FormLabel>
							<FormControl>
								<DatePicker
									value={field.value}
									onChange={(v) => field.onChange(v ?? '')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='currency'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Currency</FormLabel>
							<FormControl>
								<SearchableSelect
									options={currencyOptions}
									value={field.value}
									className='w-full'
									onChange={(v) => field.onChange(v)}
									placeholder='Select currency'
									searchPlaceholder='Search currencies...'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				{selectedCurrency && selectedCurrency !== 'OMR' && (
					<FormField
						control={form.control}
						name='rateToOmanRial'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Exchange rate (1 {selectedCurrency} = OMR)
								</FormLabel>
								<FormControl>
									<Input
										type='number'
										step='0.0001'
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value
													? Number.parseFloat(e.target.value)
													: undefined
											)
										}
										placeholder='e.g. 0.385'
									/>
								</FormControl>
								<p className='text-xs text-muted-foreground'>
									Procurement-only &mdash; manually entered to convert to OMR.
								</p>
							</FormItem>
						)}
					/>
				)}
			</div>

			<p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground pt-2'>
				Parties & Addresses
			</p>

			<div className='grid grid-cols-2 gap-4 items-start'>
				<FormField
					control={form.control}
					name='toSupplier'
					render={({ field }) => (
						<FormItem>
							<FormLabel>To (supplier)</FormLabel>
							<FormControl>
								<Input
									{...field}
									value={field.value ?? ''}
									placeholder='M/s. Supplier Name'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='correspondenceAddress'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Correspondence address</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									value={field.value ?? ''}
									placeholder='Company address, phone, fax, email...'
									className='min-h-[100px]'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='deliveryTo'
					render={({ field }) => (
						<FormItem className='col-span-2'>
							<FormLabel>Delivery to (address)</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									value={field.value ?? ''}
									placeholder='Delivery site address'
									className='min-h-[80px]'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='subject'
					render={({ field }) => (
						<FormItem className='col-span-2'>
							<FormLabel>Subject</FormLabel>
							<FormControl>
								<Input
									{...field}
									value={field.value ?? ''}
									placeholder='e.g. Supply of HDPE Bottles 500ml'
								/>
							</FormControl>
						</FormItem>
					)}
				/>
			</div>
		</div>
	);
}
