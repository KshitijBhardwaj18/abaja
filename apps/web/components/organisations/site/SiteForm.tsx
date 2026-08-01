'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateSiteSchema } from '@repo/schemas';
import type { CreateSiteInput, SiteType, UpdateSiteInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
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
import { MapPin } from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useAllOrganisationsQuery } from '@/queries';

interface SiteFormProps {
	mode: 'create' | 'edit';
	site?: SiteType | null;
	onSubmit: (data: CreateSiteInput | UpdateSiteInput) => void;
	onDirtyChange?: (dirty: boolean) => void;
}

export function SiteForm({
	mode,
	site,
	onSubmit,
	onDirtyChange,
}: SiteFormProps) {
	const isEditMode = mode === 'edit';
	const { data: organisations = [], isLoading: isOrgsLoading } =
		useAllOrganisationsQuery();

	const orgOptions = useMemo(
		() =>
			organisations.map((org) => ({
				label: `${org.name} (${org.code})`,
				value: org.id,
			})),
		[organisations]
	);

	const form = useForm<CreateSiteInput>({
		resolver: zodResolver(CreateSiteSchema),
		defaultValues: {
			organisationIds: site?.organisations?.map((o) => o.organisationId) ?? [],
			name: site?.name ?? '',
			code: site?.code ?? '',
			isActive: site?.isActive ?? true,
		},
	});

	const isDirty = form.formState.isDirty;

	useEffect(() => {
		onDirtyChange?.(isDirty);
	}, [isDirty, onDirtyChange]);

	useEffect(() => {
		if (site) {
			form.reset({
				organisationIds: site.organisations?.map((o) => o.organisationId) ?? [],
				name: site.name,
				code: site.code,
				isActive: site.isActive,
			});
		}
	}, [site, form]);

	const handleFormSubmit = useCallback(
		(data: CreateSiteInput) => {
			if (isEditMode) {
				onSubmit({
					name: data.name,
					code: data.code,
					isActive: data.isActive,
					organisationIds: data.organisationIds,
				} satisfies UpdateSiteInput);
			} else {
				onSubmit(data);
			}
		},
		[isEditMode, onSubmit]
	);

	const handleSubmit = useSubmitWithErrorFocus(form, handleFormSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='site-form' onSubmit={handleSubmit} className='space-y-6'>
				<Card className='overflow-hidden shadow-none px-0 pt-0'>
					<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
						<CardTitle className='flex items-center gap-2 text-base'>
							<MapPin className='size-5 text-primary' />
							Site Details
						</CardTitle>
					</CardHeader>
					<CardContent className='space-y-6 pt-0'>
						<div className='grid grid-cols-3 gap-4 items-start'>
							<FormField
								control={form.control}
								name='code'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Code</FormLabel>
										<FormControl>
											<Input
												{...field}
												value={field.value ?? ''}
												placeholder='Leave blank to auto generate'
											/>
										</FormControl>
										<p className='text-xs text-muted-foreground'>
											Auto-generated from site name if left blank.
										</p>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='name'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											Name <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												{...field}
												placeholder='e.g. Raw Materials Store'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='organisationIds'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											Organisations <RequiredStar />
										</FormLabel>
										<FormControl>
											<MultiSelect
												options={orgOptions}
												onValueChange={field.onChange}
												defaultValue={field.value ?? []}
												placeholder={
													isOrgsLoading
														? 'Loading organisations...'
														: 'Select organisations'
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
								name='isActive'
								render={({ field }) => (
									<FormItem className='flex items-center justify-between'>
										<div>
											<FormLabel>Active</FormLabel>
											<FormDescription>
												Mark this site as active or inactive.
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
						</div>
					</CardContent>
				</Card>
			</form>
		</Form>
	);
}
