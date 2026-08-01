'use client';

import type { CreatePurchaseOrderInput, PurchaseOrderType } from '@repo/types';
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
import { useAllSuppliersQuery, useCurrenciesQuery } from '@/queries';
import { LetterheadPicker } from './letterhead-picker';

interface PoHeaderSectionProps {
	form: UseFormReturn<CreatePurchaseOrderInput>;
	po: PurchaseOrderType;
}

export function PoHeaderSection({ form, po }: PoHeaderSectionProps) {
	const { data: currencies = [] } = useCurrenciesQuery();
	const { data: suppliers = [] } = useAllSuppliersQuery();
	const selectedCurrency = form.watch('currency');

	// Import lines always go through the full RFQ → comparison → award flow -
	// the awarded supplier is fixed and shown read-only. Local lines may or
	// may not have an award; when they don't (or the user wants to override),
	// the field stays a normal editable dropdown.
	const isImportPo =
		po.polines.length > 0 &&
		po.polines.every((l) => l.requisitionLine?.purchaseType === 'IMPORT');

	const currencyOptions = useMemo(
		() =>
			currencies.map((c) => ({
				label: `${c.isoCode} - ${c.currencyName}`,
				value: c.isoCode,
			})),
		[currencies]
	);

	// Real FK into Supplier master data - masterSupplierId is the source of
	// truth; toSupplier is kept in sync as denormalized display text (the
	// backend re-derives it from the master record too, on save).
	const supplierOptions = useMemo(
		() => suppliers.map((s) => ({ label: s.name, value: s.id })),
		[suppliers]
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
									Procurement-only - manually entered to convert to OMR.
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
				<div className='space-y-4'>
					<FormField
						control={form.control}
						name='masterSupplierId'
						render={({ field }) =>
							isImportPo ? (
								<FormItem>
									<FormLabel>To (supplier)</FormLabel>
									<FormControl>
										<Input
											value={form.watch('toSupplier') ?? ''}
											disabled
											className='disabled:opacity-100'
										/>
									</FormControl>
									<p className='text-xs text-muted-foreground'>
										Fixed to the awarded supplier from Quote Comparison.
									</p>
								</FormItem>
							) : (
								<FormItem>
									<FormLabel>To (supplier)</FormLabel>
									<FormControl>
										<SearchableSelect
											options={supplierOptions}
											value={field.value ?? ''}
											className='w-full'
											onChange={(id) => {
												field.onChange(id || null);
												const supplier = suppliers.find((s) => s.id === id);
												form.setValue('toSupplier', supplier?.name ?? '', {
													shouldDirty: true,
												});
											}}
											placeholder='Select supplier'
											searchPlaceholder='Search suppliers...'
										/>
									</FormControl>
								</FormItem>
							)
						}
					/>

					<FormField
						control={form.control}
						name='toSupplierAddress'
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Textarea
										{...field}
										value={field.value ?? ''}
										placeholder='Supplier address (auto-filled from master data, editable)'
										className='min-h-[100px]'
										disabled={isImportPo}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				</div>

				<div className='space-y-4'>
					<FormField
						control={form.control}
						name='correspondenceOrgName'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Correspondence address</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='Organisation name'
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
				</div>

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
