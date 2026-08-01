'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PayTermSchema } from '@repo/schemas';
import type { CreatePayTermInput, PayTermType } from '@repo/types';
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
import { CreditCard, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import RequiredStar from '@/components/general/RequiredStar';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreatePayTermMutation, useUpdatePayTermMutation } from '@/queries';
import { getDefaultValues } from './get-default-values';

interface PayTermFormPageProps {
	mode: 'create' | 'edit';
	payTerm?: PayTermType | null;
	isLoading?: boolean;
}

export function PayTermFormPage({
	mode,
	payTerm,
	isLoading,
}: PayTermFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreatePayTermMutation();
	const updateMutation = useUpdatePayTermMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreatePayTermInput>({
		resolver: zodResolver(PayTermSchema),
		defaultValues: getDefaultValues(payTerm),
	});

	useEffect(() => {
		if (payTerm) {
			form.reset(getDefaultValues(payTerm));
		}
	}, [payTerm, form]);

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreatePayTermInput) => {
		if (isEditMode && payTerm) {
			updateMutation.mutate(
				{ id: payTerm.id, data },
				{
					onSuccess: () => {
						allowNextNavigation();
						router.push('/master-data/payment-terms');
					},
				}
			);
		} else {
			createMutation.mutate(data, {
				onSuccess: () => {
					allowNextNavigation();
					router.push('/master-data/payment-terms');
				},
			});
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		document
			.getElementById('pay-term-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const breadcrumbLabel =
		mode === 'create' ? 'New Payment Term' : 'Edit Payment Term';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Payment Terms', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add payment term' : 'Edit payment term'}
					subtitle={
						mode === 'create'
							? 'Create a new payment term for purchase orders.'
							: 'Update the payment term details below.'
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
							id='pay-term-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<CreditCard className='size-5 text-primary' />
										Payment Term Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-2 gap-4 items-start'>
										<FormField
											control={form.control}
											name='code'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Code <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input {...field} placeholder='e.g. T-30' />
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='description'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Description <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. 30 days from invoice date'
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
															Inactive terms won't appear in purchase order
															selections.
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
