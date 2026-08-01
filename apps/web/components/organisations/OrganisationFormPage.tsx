'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DesignationNameEnum } from '@repo/enums/dist';
import { OrganisationSchema } from '@repo/schemas';
import type { OrganisationInput, OrganisationType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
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
import { Textarea } from '@repo/ui/components/textarea';
import { Building2, ExternalLink, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useAllCategoriesQuery,
	useAllUsersQuery,
	useCreateOrganisationMutation,
	useUpdateOrganisationMutation,
} from '@/queries';
import { LetterheadSection } from './LetterheadSection';

interface OrganisationFormPageProps {
	mode: 'create' | 'edit';
	organisation?: OrganisationType | null;
	isLoading?: boolean;
}

export function OrganisationFormPage({
	mode,
	organisation,
	isLoading,
}: OrganisationFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateOrganisationMutation();
	const updateMutation = useUpdateOrganisationMutation();
	const { data: allCategories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();
	const { data: fmUsers = [], isLoading: isFmUsersLoading } = useAllUsersQuery({
		designation: DesignationNameEnum.FACTORY_MANAGER,
	});

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const originalCategoryIds = useMemo(
		() => organisation?.categories?.map((c) => c.category.id) ?? [],
		[organisation]
	);

	const categoryOptions = useMemo(
		() => allCategories.map((c) => ({ label: c.name, value: c.id })),
		[allCategories]
	);

	const fmUserOptions = useMemo(
		() => fmUsers.map((u) => ({ label: u.name, value: u.id })),
		[fmUsers]
	);

	const getDefaults = useCallback(
		(org?: OrganisationType | null): OrganisationInput => ({
			name: org?.name ?? '',
			code: org?.code ?? '',
			isoFormNumber: org?.isoFormNumber ?? undefined,
			address: org?.address ?? undefined,
			isFMApprovalRequired: org?.isFMApprovalRequired ?? false,
			factoryManagerId: org?.factoryManagerId ?? undefined,
			vatNumber: org?.vatNumber ?? undefined,
			taxNumber: org?.taxNumber ?? undefined,
			phone: org?.phone ?? undefined,
			email: org?.email ?? undefined,
			website: org?.website ?? undefined,
			vatSuspensionNo: org?.vatSuspensionNo ?? undefined,
			customsCode: org?.customsCode ?? undefined,
			categoryIds: org?.categories?.map((c) => c.category.id) ?? [],
			deletedCategoryIds: [],
		}),
		[]
	);

	const form = useForm<OrganisationInput>({
		resolver: zodResolver(OrganisationSchema),
		defaultValues: getDefaults(organisation),
	});

	useEffect(() => {
		if (organisation) {
			form.reset(getDefaults(organisation));
		}
	}, [organisation, form, getDefaults]);

	const isFMEnabled = form.watch('isFMApprovalRequired');

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const handleFormSubmit = (data: OrganisationInput) => {
		const deletedCategoryIds = originalCategoryIds.filter(
			(id) => !(data.categoryIds ?? []).includes(id)
		);
		const payload = {
			...data,
			deletedCategoryIds: deletedCategoryIds.length
				? deletedCategoryIds
				: undefined,
		};

		if (isEditMode && organisation) {
			updateMutation.mutate(
				{ id: organisation.id, data: payload },
				{
					onSuccess: () => {
						allowNextNavigation();
						router.push('/master-data/organisations');
					},
				}
			);
		} else {
			createMutation.mutate(payload, {
				onSuccess: () => {
					allowNextNavigation();
					router.push('/master-data/organisations');
				},
			});
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, handleFormSubmit);

	const triggerSubmit = () => {
		document
			.getElementById('organisation-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const actionLabel =
		mode === 'create' ? 'New Organisation' : 'Edit Organisation';

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Organisations', actionLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={
						mode === 'create' ? 'Add new organisation' : 'Edit organisation'
					}
					subtitle={
						mode === 'create'
							? 'Fill in the details below to create a new organisation'
							: 'Update the organisation details below'
					}
					actions={
						<Button
							onClick={triggerSubmit}
							disabled={isSaving || (isEditMode && !isDirty)}
							className='text-white'
						>
							{isSaving ? (
								<Loader2 className='size-4 mr-1.5 animate-spin' />
							) : (
								<Save className='size-4 mr-1.5' />
							)}
							{isEditMode ? 'Save Changes' : 'Create'}
						</Button>
					}
				/>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<>
						<Form {...form}>
							<UnsavedChangesGuard when={form.formState.isDirty} />
							<form
								id='organisation-form'
								onSubmit={handleSubmit}
								className='space-y-6'
							>
								<Card className='overflow-hidden shadow-none px-0 pt-0'>
									<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
										<CardTitle className='flex items-center gap-2 text-base'>
											<Building2 className='size-5 text-primary' />
											Organisation Details
										</CardTitle>
									</CardHeader>
									<CardContent className='pt-0'>
										<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
											<FormField
												control={form.control}
												name='name'
												render={({ field }) => (
													<FormItem className='col-span-2'>
														<FormLabel>
															Organisation name <RequiredStar />
														</FormLabel>
														<FormControl>
															<Input
																{...field}
																placeholder='e.g. Oman Agro Industries LLC'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='code'
												render={({ field }) => (
													<FormItem>
														<FormLabel>
															Code <RequiredStar />
														</FormLabel>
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

											<FormField
												control={form.control}
												name='address'
												render={({ field }) => (
													<FormItem className='col-span-2'>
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
												name='vatNumber'
												render={({ field }) => (
													<FormItem>
														<FormLabel>VAT Number</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. OM1200040791'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='taxNumber'
												render={({ field }) => (
													<FormItem>
														<FormLabel>Tax Number</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. 8288134'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='vatSuspensionNo'
												render={({ field }) => (
													<FormItem>
														<FormLabel>VAT Suspension No</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. 13144033'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='customsCode'
												render={({ field }) => (
													<FormItem>
														<FormLabel>Customs Code</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. C00002539'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='phone'
												render={({ field }) => (
													<FormItem>
														<FormLabel>Phone</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. 24815485/86'
															/>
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
														<FormLabel>Email</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. purchase@albahja.com'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='website'
												render={({ field }) => (
													<FormItem>
														<FormLabel>Website</FormLabel>
														<FormControl>
															<Input
																{...field}
																value={field.value ?? ''}
																placeholder='e.g. www.albahja.com'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											{isFMEnabled && (
												<FormField
													control={form.control}
													name='factoryManagerId'
													render={({ field }) => (
														<FormItem>
															<FormLabel>
																Factory Manager <RequiredStar />
															</FormLabel>
															<FormControl>
																<SearchableSelect
																	options={fmUserOptions}
																	value={field.value ?? ''}
																	onChange={field.onChange}
																	placeholder='Select factory manager'
																	searchPlaceholder='Search users...'
																	isLoading={isFmUsersLoading}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											)}

											<FormField
												control={form.control}
												name='isFMApprovalRequired'
												render={({ field }) => (
													<FormItem>
														<div className='flex items-start justify-between gap-4'>
															<FormLabel>Factory Manager approval</FormLabel>
															<FormControl>
																<Switch
																	checked={field.value}
																	onCheckedChange={field.onChange}
																/>
															</FormControl>
														</div>
														<FormDescription>
															Require FM approval for requisitions from this
															organisation.
														</FormDescription>
													</FormItem>
												)}
											/>

											<FormField
												control={form.control}
												name='categoryIds'
												render={({ field }) => (
													<FormItem className='col-span-2'>
														<div className='flex items-center justify-between'>
															<div>
																<FormLabel>Categories</FormLabel>
																<FormDescription>
																	Tick the categories that apply to this
																	organisation.
																</FormDescription>
															</div>
															<Button
																type='button'
																variant='outline'
																size='sm'
																asChild
															>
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
										</div>
									</CardContent>
								</Card>
							</form>
						</Form>

						{isEditMode && organisation && (
							<LetterheadSection
								organisationId={organisation.id}
								headerUrl={organisation.headerUrl}
								footerUrl={organisation.footerUrl}
								stampUrl={organisation.stampUrl}
							/>
						)}
					</>
				)}
			</div>
		</>
	);
}
