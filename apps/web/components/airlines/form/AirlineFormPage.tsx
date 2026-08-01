'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { COUNTRIES } from '@repo/constants';
import { CreateAirlineSchema } from '@repo/schemas';
import type { AirlineType, CreateAirlineInput } from '@repo/types';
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
import { Plane, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateAirlineMutation, useUpdateAirlineMutation } from '@/queries';

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
	label: c.name,
	value: c.name,
}));

interface AirlineFormPageProps {
	mode: 'create' | 'edit';
	airline?: AirlineType | null;
	isLoading?: boolean;
}

const getDefaults = (a?: AirlineType | null): CreateAirlineInput => ({
	code: a?.code ?? '',
	name: a?.name ?? '',
	country: a?.country ?? undefined,
	isActive: a?.isActive ?? true,
});

export function AirlineFormPage({
	mode,
	airline,
	isLoading,
}: AirlineFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateAirlineMutation();
	const updateMutation = useUpdateAirlineMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateAirlineInput>({
		resolver: zodResolver(CreateAirlineSchema),
		defaultValues: getDefaults(airline),
		values: airline ? getDefaults(airline) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateAirlineInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/airlines');
		};
		if (isEditMode && airline) {
			updateMutation.mutate({ id: airline.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('airline-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Airline' : 'Edit Airline';

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Airlines', breadcrumbLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add airline' : 'Edit airline'}
					subtitle={
						mode === 'create' ? 'Add a new airline.' : 'Update airline details.'
					}
					actions={
						<LoadingButton
							onClick={triggerSubmit}
							isLoading={isSaving}
							disabled={(isEditMode && !isDirty) || isSaving}
							className='text-white'
						>
							{!isSaving && <Save className='size-4 mr-1.5' />}
							{isEditMode ? 'Save Changes' : 'Create'}
						</LoadingButton>
					}
				/>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<Form {...form}>
						<UnsavedChangesGuard when={form.formState.isDirty} />
						<form
							id='airline-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<Plane className='size-5 text-primary' />
										Airline Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='code'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														IATA Code <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															onChange={(e) =>
																field.onChange(e.target.value.toUpperCase())
															}
															placeholder='e.g. EK, QR, BA'
															className='uppercase'
															maxLength={3}
														/>
													</FormControl>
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
														Airline Name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. Emirates, Qatar Airways'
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
												<FormItem>
													<FormLabel>Country</FormLabel>
													<FormControl>
														<SearchableSelect
															options={COUNTRY_OPTIONS}
															value={field.value ?? ''}
															onChange={field.onChange}
															placeholder='Select country'
															searchPlaceholder='Search countries...'
															emptyMessage='No country found.'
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
												<FormItem className='col-span-1 flex items-center justify-between mt-1'>
													<div>
														<FormLabel>Active</FormLabel>
														<FormDescription>
															Inactive airlines won't appear in selections.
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
				)}
			</div>
		</>
	);
}
