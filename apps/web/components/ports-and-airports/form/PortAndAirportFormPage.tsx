'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { COUNTRIES } from '@repo/constants';
import { PortAndAirportTypeEnum } from '@repo/enums';
import { CreatePortAndAirportSchema } from '@repo/schemas';
import type {
	CreatePortAndAirportInput,
	PortAndAirportType,
} from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { MapPin, Save } from 'lucide-react';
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
import {
	useCreatePortAndAirportMutation,
	useUpdatePortAndAirportMutation,
} from '@/queries';

interface PortAndAirportFormPageProps {
	mode: 'create' | 'edit';
	item?: PortAndAirportType | null;
	isLoading?: boolean;
}

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
	label: c.name,
	value: c.name,
}));

export function PortAndAirportFormPage({
	mode,
	item,
	isLoading,
}: PortAndAirportFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreatePortAndAirportMutation();
	const updateMutation = useUpdatePortAndAirportMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const getDefaults = (
		i?: PortAndAirportType | null
	): CreatePortAndAirportInput => ({
		type: (i?.type as PortAndAirportTypeEnum) ?? PortAndAirportTypeEnum.PORT,
		code: i?.code ?? '',
		name: i?.name ?? '',
		city: i?.city ?? undefined,
		country: i?.country ?? undefined,
	});

	const form = useForm<CreatePortAndAirportInput>({
		resolver: zodResolver(CreatePortAndAirportSchema),
		defaultValues: getDefaults(item),
		values: item ? getDefaults(item) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreatePortAndAirportInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/ports-and-airports');
		};
		if (isEditMode && item) {
			updateMutation.mutate({ id: item.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('port-airport-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Location' : 'Edit Location';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Ports & Airports', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add location' : 'Edit location'}
					subtitle={
						mode === 'create'
							? 'Add a new port or airport location.'
							: 'Update port or airport details.'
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
							id='port-airport-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<MapPin className='size-5 text-primary' />
										Location Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='type'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Type <RequiredStar />
													</FormLabel>
													<FormControl>
														<Select
															key={field.value}
															value={field.value}
															onValueChange={field.onChange}
														>
															<SelectTrigger className='w-full'>
																<SelectValue placeholder='Select type' />
															</SelectTrigger>
															<SelectContent>
																<SelectItem value={PortAndAirportTypeEnum.PORT}>
																	Sea port
																</SelectItem>
																<SelectItem
																	value={PortAndAirportTypeEnum.AIRPORT}
																>
																	Airport
																</SelectItem>
															</SelectContent>
														</Select>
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
															placeholder='e.g. OMMCT'
															className='uppercase'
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
												<FormItem className='col-span-2'>
													<FormLabel>
														Name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. Port Sultan Qaboos'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='city'
											render={({ field }) => (
												<FormItem>
													<FormLabel>City</FormLabel>
													<FormControl>
														<Input
															{...field}
															value={field.value ?? ''}
															placeholder='e.g. Muscat'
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
