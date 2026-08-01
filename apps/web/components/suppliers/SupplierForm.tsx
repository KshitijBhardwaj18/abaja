'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { COUNTRIES, SUPPLIER_TYPE_OPTIONS } from '@repo/constants';
import { SupplierSchema } from '@repo/schemas';
import type { SupplierInput } from '@repo/types';
import { Combobox } from '@repo/ui/components/combobox';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useAllCategoriesQuery } from '@/queries';

interface SupplierFormProps {
	onSubmit: (data: SupplierInput) => void;
	onDirtyChange?: (isDirty: boolean) => void;
}

const TYPE_OPTIONS = SUPPLIER_TYPE_OPTIONS.map((t) => ({
	label: t.label,
	value: t.value,
}));

export function SupplierForm({ onSubmit, onDirtyChange }: SupplierFormProps) {
	const { data: allCategories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();

	const categoryOptions = useMemo(
		() => allCategories.map((c) => ({ label: c.name, value: c.id })),
		[allCategories]
	);

	const countryOptions = useMemo(
		() => COUNTRIES.map((c) => ({ label: c.name, value: c.code })),
		[]
	);

	const form = useForm<SupplierInput>({
		resolver: zodResolver(SupplierSchema),
		defaultValues: {
			name: '',
			email: '',
			types: [],
			country: '',
			categoryIds: [],
		},
	});

	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='supplier-form' onSubmit={handleSubmit} className='space-y-6'>
				<div className='grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2'>
					<FormField
						control={form.control}
						name='name'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Supplier name</FormLabel>
								<FormControl>
									<Input {...field} placeholder='e.g. John Doe' />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='email'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Supplier email</FormLabel>
								<FormControl>
									<Input
										{...field}
										type='email'
										placeholder='e.g. sales@supplier.com'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='types'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Supplier type</FormLabel>
								<FormControl>
									<MultiSelect
										options={TYPE_OPTIONS}
										onValueChange={field.onChange}
										defaultValue={field.value ?? []}
										placeholder='Select supplier type'
										className='w-full dark:bg-input/30'
										compact
										maxCount={2}
										modalPopover
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='country'
						render={({ field }) => (
							<FormItem className='flex flex-col'>
								<FormLabel>Country</FormLabel>
								<FormControl>
									<Combobox
										options={countryOptions}
										value={field.value || undefined}
										onValueChange={field.onChange}
										placeholder='Select country'
										searchPlaceholder='Search country...'
										emptyText='No country found.'
										className='w-full'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<FormField
					control={form.control}
					name='categoryIds'
					render={({ field }) => (
						<FormItem>
							<div className='flex items-center justify-between'>
								<div className='flex items-center gap-2'>
									<FormLabel>Categories</FormLabel>
									<FormDescription>
										The categories this supplier can supply.
									</FormDescription>
								</div>
							</div>
							<FormControl>
								<MultiSelect
									options={categoryOptions}
									onValueChange={field.onChange}
									defaultValue={field.value ?? []}
									placeholder={
										isCategoriesLoading
											? 'Loading categories...'
											: 'Select categories'
									}
									className='w-full dark:bg-input/30'
									compact
									maxCount={2}
									modalPopover
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</form>
		</Form>
	);
}
