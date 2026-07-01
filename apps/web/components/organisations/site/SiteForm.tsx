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
import { Switch } from '@repo/ui/components/switch';
import { MapPin } from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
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
			organisationId: site?.organisationId ?? '',
			name: site?.name ?? '',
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
				organisationId: site.organisationId,
				name: site.name,
				isActive: site.isActive,
			});
		}
	}, [site, form]);

	const handleFormSubmit = useCallback(
		(data: CreateSiteInput) => {
			if (isEditMode) {
				onSubmit({
					name: data.name,
					isActive: data.isActive,
				} satisfies UpdateSiteInput);
			} else {
				onSubmit(data);
			}
		},
		[isEditMode, onSubmit]
	);

	return (
		<Form {...form}>
			<form
				id='site-form'
				onSubmit={form.handleSubmit(handleFormSubmit)}
				className='space-y-6'
			>
				<Card className='overflow-hidden shadow-none px-0 pt-0'>
					<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
						<CardTitle className='flex items-center gap-2 text-base'>
							<MapPin className='size-5 text-primary' />
							Site Details
						</CardTitle>
					</CardHeader>
					<CardContent className='space-y-6 pt-0'>
						<div className='grid grid-cols-3 gap-4 items-start'>
							<div className='space-y-2'>
								<FormLabel>Code</FormLabel>
								<Input
									value={isEditMode ? (site?.code ?? '') : ''}
									disabled
									placeholder='Auto-generated'
								/>
								<p className='text-xs text-muted-foreground'>
									Auto-generated from org & name
								</p>
							</div>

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
								name='organisationId'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											Org <RequiredStar />
										</FormLabel>
										<FormControl>
											<SearchableSelect
												options={orgOptions}
												value={field.value}
												onChange={field.onChange}
												placeholder='Select...'
												searchPlaceholder='Search organisations...'
												emptyMessage='No organisations found.'
												isLoading={isOrgsLoading}
												disabled={isEditMode}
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
