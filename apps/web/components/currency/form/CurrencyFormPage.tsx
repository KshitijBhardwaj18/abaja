'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CurrencySchema } from '@repo/schemas';
import type { CreateCurrencyInput, CurrencyType } from '@repo/types';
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
import { Coins, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import RequiredStar from '@/components/general/RequiredStar';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import {
	useCreateCurrencyMutation,
	useUpdateCurrencyMutation,
} from '@/queries';

interface CurrencyFormPageProps {
	mode: 'create' | 'edit';
	currency?: CurrencyType | null;
	isLoading?: boolean;
}

const getDefaults = (c?: CurrencyType | null): CreateCurrencyInput => ({
	isoCode: c?.isoCode ?? '',
	currencyName: c?.currencyName ?? '',
	countryOrRegion: c?.countryOrRegion ?? undefined,
	symbol: c?.symbol ?? undefined,
	numericIsoCode: c?.numericIsoCode ?? undefined,
	rateToOmanRial: c?.rateToOmanRial ? Number(c.rateToOmanRial) : undefined,
});

export function CurrencyFormPage({
	mode,
	currency,
	isLoading,
}: CurrencyFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateCurrencyMutation();
	const updateMutation = useUpdateCurrencyMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateCurrencyInput>({
		resolver: zodResolver(CurrencySchema),
		defaultValues: getDefaults(currency),
		values: currency ? getDefaults(currency) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const handleSubmit = (data: CreateCurrencyInput) => {
		const redirect = () => router.push('/master-data/currencies');

		if (isEditMode && currency) {
			updateMutation.mutate({ id: currency.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const triggerSubmit = () => {
		(
			document.getElementById('currency-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Currency' : 'Edit Currency';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Currencies', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title={mode === 'create' ? 'Add currency' : 'Edit currency'}
					subtitle={
						mode === 'create'
							? 'Create a new currency. Fields marked * are required.'
							: 'Update currency details.'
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
						<form
							id='currency-form'
							onSubmit={form.handleSubmit(handleSubmit)}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<Coins className='size-5 text-primary' />
										Currency Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='isoCode'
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
															placeholder='e.g. USD'
															className='uppercase'
															maxLength={3}
															disabled={isEditMode}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='currencyName'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input {...field} placeholder='e.g. US Dollar' />
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='countryOrRegion'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Country <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															value={field.value ?? ''}
															placeholder='e.g. United States'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='symbol'
											render={({ field }) => (
												<FormItem>
													<FormLabel>Symbol</FormLabel>
													<FormControl>
														<Input
															{...field}
															value={field.value ?? ''}
															placeholder='e.g. $'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='numericIsoCode'
											render={({ field }) => (
												<FormItem>
													<FormLabel>Numeric Code</FormLabel>
													<FormControl>
														<Input
															{...field}
															value={field.value ?? ''}
															placeholder='e.g. 840'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='rateToOmanRial'
											render={({ field }) => (
												<FormItem>
													<FormLabel>Rate → OMR</FormLabel>
													<FormControl>
														<Input
															{...field}
															type='number'
															step='any'
															value={field.value ?? ''}
															onChange={(e) =>
																field.onChange(
																	e.target.value
																		? Number(e.target.value)
																		: undefined
																)
															}
															placeholder='e.g. 0.3845'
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
