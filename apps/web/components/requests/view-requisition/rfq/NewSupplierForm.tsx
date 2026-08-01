'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { COUNTRIES, SUPPLIER_TYPE_OPTIONS } from '@repo/constants';
import { SupplierSchema } from '@repo/schemas';
import type { SupplierInput } from '@repo/types';
import { Combobox } from '@repo/ui/components/combobox';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { UserPlus, X } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useAllCategoriesQuery, useCreateSupplierMutation } from '@/queries';

const TYPE_OPTIONS = SUPPLIER_TYPE_OPTIONS.map((t) => ({
	label: t.label,
	value: t.value,
}));

interface NewSupplierFormProps {
	defaultCategoryId: string | null;
	defaultTypes?: string[];
	onCreated: (supplierId: string) => void;
	onCancel: () => void;
}

export function NewSupplierForm({
	defaultCategoryId,
	defaultTypes,
	onCreated,
	onCancel,
}: NewSupplierFormProps) {
	const form = useForm<SupplierInput>({
		resolver: zodResolver(SupplierSchema),
		defaultValues: {
			name: '',
			email: '',
			country: '',
			types: defaultTypes ?? [],
			categoryIds: defaultCategoryId ? [defaultCategoryId] : [],
		},
	});

	const createMutation = useCreateSupplierMutation({ silent: true });

	const { data: allCategories = [] } = useAllCategoriesQuery();
	const categoryOptions = useMemo(
		() => allCategories.map((c) => ({ label: c.name, value: c.id })),
		[allCategories]
	);

	const countryOptions = useMemo(
		() => COUNTRIES.map((c) => ({ label: c.name, value: c.code })),
		[]
	);

	const handleSubmit = useSubmitWithErrorFocus(form, (values) => {
		createMutation.mutate(values, {
			onSuccess: (supplier) => {
				onCreated(supplier.id);
				form.reset({
					name: '',
					email: '',
					country: '',
					types: [],
					categoryIds: defaultCategoryId ? [defaultCategoryId] : [],
				});
			},
		});
	});

	return (
		<div className='rounded-lg border border-border/60 p-4 space-y-3'>
			<div className='flex items-center justify-between'>
				<p className='text-sm font-semibold'>New supplier</p>
				<button
					type='button'
					onClick={onCancel}
					className='text-muted-foreground hover:text-foreground transition-colors'
				>
					<X className='size-4' />
				</button>
			</div>
			<div className='grid grid-cols-2 gap-3'>
				<div className='space-y-1'>
					<Label className='text-xs'>
						Name <span className='text-destructive'>*</span>
					</Label>
					<Input placeholder='e.g. Gulf Polymers' {...form.register('name')} />
					{form.formState.errors.name && (
						<p className='text-xs text-destructive'>
							{form.formState.errors.name.message}
						</p>
					)}
				</div>
				<div className='space-y-1'>
					<Label className='text-xs'>
						Email <span className='text-destructive'>*</span>
					</Label>
					<Input
						placeholder='sales@example.com'
						type='email'
						{...form.register('email')}
					/>
					{form.formState.errors.email && (
						<p className='text-xs text-destructive'>
							{form.formState.errors.email.message}
						</p>
					)}
				</div>
				<div className='space-y-1'>
					<Label className='text-xs'>
						Type <span className='text-destructive'>*</span>
					</Label>
					<MultiSelect
						options={TYPE_OPTIONS}
						onValueChange={(v) =>
							form.setValue('types', v, { shouldValidate: true })
						}
						defaultValue={form.watch('types')}
						placeholder='Select type'
						className='w-full dark:bg-input/30'
						compact
						maxCount={2}
						modalPopover
					/>
					{form.formState.errors.types && (
						<p className='text-xs text-destructive'>
							{form.formState.errors.types.message}
						</p>
					)}
				</div>
				<div className='space-y-1'>
					<Label className='text-xs'>
						Country <span className='text-destructive'>*</span>
					</Label>
					<Combobox
						options={countryOptions}
						value={form.watch('country') || undefined}
						onValueChange={(v) =>
							form.setValue('country', v === form.watch('country') ? '' : v, {
								shouldValidate: true,
							})
						}
						placeholder='Select country'
						searchPlaceholder='Search country...'
						emptyText='No country found.'
						className='w-full'
					/>
					{form.formState.errors.country && (
						<p className='text-xs text-destructive'>
							{form.formState.errors.country.message}
						</p>
					)}
				</div>
			</div>
			<div className='space-y-1'>
				<Label className='text-xs'>Categories</Label>
				<MultiSelect
					options={categoryOptions}
					onValueChange={(v) => form.setValue('categoryIds', v)}
					defaultValue={form.watch('categoryIds') ?? []}
					placeholder='Select categories'
					className='w-full dark:bg-input/30'
					compact
					maxCount={2}
					modalPopover
				/>
			</div>
			<div className='flex justify-end'>
				<LoadingButton
					size='sm'
					onClick={handleSubmit}
					isLoading={createMutation.isPending}
					className='text-white'
				>
					{!createMutation.isPending && (
						<UserPlus className='size-3.5 mr-1.5' />
					)}
					Create & select
				</LoadingButton>
			</div>
		</div>
	);
}
