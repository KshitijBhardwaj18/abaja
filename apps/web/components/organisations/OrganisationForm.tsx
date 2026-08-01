'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { OrganisationSchema } from '@repo/schemas';
import type { OrganisationInput, OrganisationType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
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
import { Switch } from '@repo/ui/components/switch';
import { Textarea } from '@repo/ui/components/textarea';
import { ExternalLink, Save } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useAllCategoriesQuery } from '@/queries';

interface OrganisationFormProps {
	organisation?: OrganisationType | null;
	onSubmit: (data: OrganisationInput) => void;
	onCancel: () => void;
	isLoading: boolean;
}

export function OrganisationForm({
	organisation,
	onSubmit,
	onCancel,
	isLoading,
}: OrganisationFormProps) {
	const isEditMode = !!organisation;
	const { data: allCategories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();

	const originalCategoryIds = useMemo(
		() => organisation?.categories?.map((c) => c.category.id) ?? [],
		[organisation]
	);

	const categoryOptions = useMemo(
		() => allCategories.map((c) => ({ label: c.name, value: c.id })),
		[allCategories]
	);

	const getDefaultValues = useCallback(
		(org?: OrganisationType | null): OrganisationInput => ({
			name: org?.name ?? '',
			code: org?.code ?? '',
			isoFormNumber: org?.isoFormNumber ?? undefined,
			address: org?.address ?? undefined,
			isFMApprovalRequired: org?.isFMApprovalRequired ?? false,
			categoryIds: org?.categories?.map((c) => c.category.id) ?? [],
			deletedCategoryIds: [],
		}),
		[]
	);

	const form = useForm<OrganisationInput>({
		resolver: zodResolver(OrganisationSchema),
		defaultValues: getDefaultValues(organisation),
	});

	useEffect(() => {
		form.reset(getDefaultValues(organisation));
	}, [organisation, form, getDefaultValues]);

	const handleFormSubmit = (data: OrganisationInput) => {
		const deletedCategoryIds = originalCategoryIds.filter(
			(id) => !(data.categoryIds ?? []).includes(id)
		);

		onSubmit({
			...data,
			deletedCategoryIds: deletedCategoryIds.length
				? deletedCategoryIds
				: undefined,
		});
	};

	const handleSubmit = useSubmitWithErrorFocus(form, handleFormSubmit);

	return (
		<Form {...form}>
			<form onSubmit={handleSubmit} className='space-y-6'>
				<FormField
					control={form.control}
					name='name'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Organisation name</FormLabel>
							<FormControl>
								<Input {...field} placeholder='e.g. Oman Agro Industries LLC' />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<div className='grid grid-cols-2 gap-4 items-start'>
					<FormField
						control={form.control}
						name='code'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Code</FormLabel>
								<FormControl>
									<Input
										{...field}
										onChange={(e) =>
											field.onChange(e.target.value.toUpperCase())
										}
										placeholder='e.g. OAI'
										className='uppercase'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name='isoFormNumber'
						render={({ field }) => (
							<FormItem>
								<FormLabel>ISO form number</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='e.g. OAI/F/53'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<FormField
					control={form.control}
					name='address'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Address</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									value={field.value ?? ''}
									placeholder='Registered / site address'
									rows={2}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='categoryIds'
					render={({ field }) => (
						<FormItem>
							<div className='flex items-center justify-between'>
								<div>
									<FormLabel>Categories</FormLabel>
									<FormDescription>
										Tick the categories that apply to this organisation.
									</FormDescription>
								</div>
								<Button type='button' variant='outline' size='sm' asChild>
									<Link href='/master-data/categories'>
										<ExternalLink className='size-3.5 mr-1.5' />
										Manage categories
									</Link>
								</Button>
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
									maxCount={1}
									modalPopover
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='isFMApprovalRequired'
					render={({ field }) => (
						<FormItem className='flex items-center justify-between'>
							<div>
								<FormLabel>Factory Manager approval</FormLabel>
								<FormDescription>
									Require FM approval for requisitions from this organisation.
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<div className='flex items-center justify-end gap-3 pt-2'>
					<Button type='button' variant='outline' onClick={onCancel}>
						Cancel
					</Button>
					<LoadingButton
						type='submit'
						className='text-white'
						isLoading={isLoading}
						disabled={isLoading}
					>
						{!isLoading && <Save className='size-4 mr-1.5' />}
						{isEditMode ? 'Save Changes' : 'Create'}
					</LoadingButton>
				</div>
			</form>
		</Form>
	);
}
