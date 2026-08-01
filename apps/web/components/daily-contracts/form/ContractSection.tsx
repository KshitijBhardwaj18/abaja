'use client';

import type { CreateDailyContractInput } from '@repo/types';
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
import { FileText } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface ContractSectionProps {
	form: UseFormReturn<CreateDailyContractInput>;
	orgOptions: SearchableSelectOption[];
	categoryOptions: SearchableSelectOption[];
	supplierOptions: SearchableSelectOption[];
}

export function ContractSection({
	form,
	orgOptions,
	categoryOptions,
	supplierOptions,
}: ContractSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<FileText className='size-5 text-primary' />
					Contract
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Organisation, supplier, category and the contract reference.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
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
										onChange={field.onChange}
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
								<FormLabel>Supplier</FormLabel>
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
						name='contractAmount'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Contract amount (OMR) <RequiredStar />
								</FormLabel>
								<FormControl>
									<Input
										type='number'
										min={0}
										step='0.001'
										value={field.value}
										onChange={(e) =>
											field.onChange(Number.parseFloat(e.target.value) || 0)
										}
										placeholder='0.000'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='poNumber'
						render={({ field }) => (
							<FormItem>
								<FormLabel>PO number</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='auto if blank'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</CardContent>
		</Card>
	);
}
