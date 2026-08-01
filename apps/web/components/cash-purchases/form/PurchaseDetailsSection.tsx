'use client';

import type { CashPurchaseType, CreateCashPurchaseInput } from '@repo/types';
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
import { formatDate } from '@repo/utils';
import { ShoppingCart } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface PurchaseDetailsSectionProps {
	form: UseFormReturn<CreateCashPurchaseInput>;
	isEditMode: boolean;
	cashPurchase?: CashPurchaseType | null;
	orgOptions: SearchableSelectOption[];
	siteOptions: SearchableSelectOption[];
	categoryOptions: SearchableSelectOption[];
	supplierOptions: SearchableSelectOption[];
	userOptions: SearchableSelectOption[];
}

export function PurchaseDetailsSection({
	form,
	isEditMode,
	cashPurchase,
	orgOptions,
	siteOptions,
	categoryOptions,
	supplierOptions,
	userOptions,
}: PurchaseDetailsSectionProps) {
	const watchedOrgId = form.watch('organisationId');

	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<ShoppingCart className='size-5 text-primary' />
					Purchase Details
				</CardTitle>
			</CardHeader>
			<CardContent className='pt-0'>
				<div className='grid grid-cols-2 gap-4 items-start'>
					<FormField
						control={form.control}
						name='organisationId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Organisation <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={orgOptions}
										value={field.value}
										onChange={(v) => {
											field.onChange(v);
											form.setValue('siteId', undefined);
										}}
										placeholder='Select organisation'
										searchPlaceholder='Search organisations...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='siteId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Site</FormLabel>
								<FormControl>
									<SearchableSelect
										options={siteOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select site'
										searchPlaceholder='Search sites...'
										disabled={!watchedOrgId}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='categoryId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Category <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={categoryOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder='Select category'
										searchPlaceholder='Search categories...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='supplierId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Supplier / vendor</FormLabel>
								<FormControl>
									<SearchableSelect
										options={supplierOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select supplier'
										searchPlaceholder='Search suppliers...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='handlerId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Handler</FormLabel>
								<FormControl>
									<SearchableSelect
										options={userOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select handler'
										searchPlaceholder='Search users...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='logOnBehalfOfId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Log on behalf of</FormLabel>
								<FormControl>
									<SearchableSelect
										options={userOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select user'
										searchPlaceholder='Search users...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='purchaseDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Purchase date <RequiredStar />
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

					<div>
						<p className='text-sm font-medium mb-1.5'>Logged on</p>
						<DatePicker
							value={
								isEditMode && cashPurchase
									? (formatDate(cashPurchase.loggedOnDate, 'yyyy-MM-dd') ??
										undefined)
									: (formatDate(new Date(), 'yyyy-MM-dd') ?? undefined)
							}
							disabled
						/>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
