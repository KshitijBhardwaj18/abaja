'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DailyContractSchema } from '@repo/schemas';
import type { CreateDailyContractInput, DailyContractType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Form } from '@repo/ui/components/form';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';
import type { Resolver } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useAllCategoriesQuery,
	useAllOrganisationsQuery,
	useAllSuppliersQuery,
	useCreateDailyContractMutation,
	useUpdateDailyContractMutation,
} from '@/queries';
import { ContractSection } from './ContractSection';
import { getDefaultValues } from './get-default-values';
import { ScheduleTermsSection } from './ScheduleTermsSection';
import { TermsSection } from './TermsSection';

interface DailyContractFormPageProps {
	mode: 'create' | 'edit';
	dailyContract?: DailyContractType | null;
	isLoading?: boolean;
}

export function DailyContractFormPage({
	mode,
	dailyContract,
	isLoading,
}: DailyContractFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateDailyContractMutation();
	const updateMutation = useUpdateDailyContractMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;

	const form = useForm<CreateDailyContractInput>({
		resolver: zodResolver(
			DailyContractSchema
		) as Resolver<CreateDailyContractInput>,
		defaultValues: getDefaultValues(dailyContract),
	});

	useEffect(() => {
		if (dailyContract) {
			form.reset(getDefaultValues(dailyContract));
		}
	}, [dailyContract, form]);

	// Data queries
	const { data: organisations = [] } = useAllOrganisationsQuery();
	const { data: categories = [] } = useAllCategoriesQuery();
	const { data: suppliers = [] } = useAllSuppliersQuery();

	// Memoized options
	const orgOptions = useMemo(
		() => organisations.map((o) => ({ label: o.name, value: o.id })),
		[organisations]
	);
	const categoryOptions = useMemo(
		() => categories.map((c) => ({ label: c.name, value: c.id })),
		[categories]
	);
	const supplierOptions = useMemo(
		() => suppliers.map((s) => ({ label: s.name, value: s.id })),
		[suppliers]
	);

	const goBack = useCallback(() => {
		if (isEditMode && dailyContract) {
			router.push(`/daily-contracts/view/${dailyContract.id}`);
		} else {
			router.push('/daily-contracts');
		}
	}, [isEditMode, dailyContract, router]);

	const goBackAfterSave = useCallback(() => {
		allowNextNavigation();
		goBack();
	}, [goBack]);

	const onSubmit = useCallback(
		(data: CreateDailyContractInput) => {
			if (isEditMode && dailyContract) {
				updateMutation.mutate(
					{ id: dailyContract.id, data },
					{ onSuccess: goBackAfterSave }
				);
			} else {
				createMutation.mutate(data, { onSuccess: goBackAfterSave });
			}
		},
		[isEditMode, dailyContract, createMutation, updateMutation, goBackAfterSave]
	);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		document
			.getElementById('daily-contract-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const breadcrumbLabel =
		mode === 'create' ? 'New Daily Contract' : 'Edit Daily Contract';

	return (
		<>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<PageHeader
				breadcrumbs={['Procurement', 'Daily Contracts', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						title={
							mode === 'create' ? 'New daily contract' : 'Edit daily contract'
						}
						subtitle={
							mode === 'create'
								? 'A rate contract for regular supply — items are logged against this PO and settled by Accounts.'
								: 'Update the daily contract details below.'
						}
						isDirty={form.formState.isDirty}
						actions={
							<div className='flex items-center gap-2'>
								<Button variant='outline' onClick={goBack} disabled={isSaving}>
									Cancel
								</Button>
								<LoadingButton
									onClick={triggerSubmit}
									isLoading={isSaving}
									disabled={(isEditMode && !form.formState.isDirty) || isSaving}
									className='text-white'
								>
									{!isSaving && <Save className='size-4 mr-1.5' />}
									{isEditMode ? 'Save changes' : 'Create contract'}
								</LoadingButton>
							</div>
						}
					/>
				</div>
				<div className='p-6 space-y-6'>
					{isLoading ? (
						<div className='flex items-center justify-center py-20'>
							<GlobalLoading />
						</div>
					) : (
						<Form {...form}>
							<form
								id='daily-contract-form'
								onSubmit={handleSubmit}
								className='space-y-6'
							>
								<ContractSection
									form={form}
									orgOptions={orgOptions}
									categoryOptions={categoryOptions}
									supplierOptions={supplierOptions}
								/>
								<ScheduleTermsSection form={form} />
								<TermsSection form={form} />
							</form>
						</Form>
					)}
				</div>
			</div>
		</>
	);
}
