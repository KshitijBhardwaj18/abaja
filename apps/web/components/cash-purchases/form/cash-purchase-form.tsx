'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DesignationNameEnum } from '@repo/enums/dist';
import { CashPurchaseSchema } from '@repo/schemas';
import type { CashPurchaseType, CreateCashPurchaseInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Form } from '@repo/ui/components/form';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
	useAllItemsQuery,
	useAllOrganisationsQuery,
	useAllSuppliersQuery,
	useAllUomsQuery,
	useAllUsersQuery,
	useCreateCashPurchaseMutation,
	useRequisitionsQuery,
	useUpdateCashPurchaseMutation,
} from '@/queries';
import { useSitesQuery } from '@/queries/sites.query';
import { getDefaultValues } from './get-default-values';
import { ItemsSection } from './ItemsSection';
import { PurchaseDetailsSection } from './PurchaseDetailsSection';
import { ReceiptNotesSection } from './ReceiptNotesSection';
import { RequisitionSection } from './RequisitionSection';

interface CashPurchaseFormPageProps {
	mode: 'create' | 'edit';
	cashPurchase?: CashPurchaseType | null;
	isLoading?: boolean;
}

export function CashPurchaseFormPage({
	mode,
	cashPurchase,
	isLoading,
}: CashPurchaseFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateCashPurchaseMutation();
	const updateMutation = useUpdateCashPurchaseMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	// Receipt file state — only sent on save
	const [pendingReceipt, setPendingReceipt] = useState<File | null>(null);
	const [receiptRemoved, setReceiptRemoved] = useState(false);

	const form = useForm<CreateCashPurchaseInput>({
		resolver: zodResolver(CashPurchaseSchema),
		defaultValues: getDefaultValues(cashPurchase),
	});

	const watchedOrgId = form.watch('organisationId');

	useEffect(() => {
		if (cashPurchase) {
			form.reset(getDefaultValues(cashPurchase));
			setPendingReceipt(null);
			setReceiptRemoved(false);
		}
	}, [cashPurchase, form]);

	useEffect(() => {
		const hasReceiptChange = !!pendingReceipt || receiptRemoved;
		setIsDirty(form.formState.isDirty || hasReceiptChange);
	}, [form.formState.isDirty, pendingReceipt, receiptRemoved]);

	// Data queries
	const { data: organisations = [] } = useAllOrganisationsQuery();
	const { data: sitesData } = useSitesQuery(
		watchedOrgId ? { organisationId: watchedOrgId } : undefined
	);
	const sites = sitesData?.data ?? [];
	const { data: categories = [] } = useAllCategoriesQuery();
	const { data: suppliers = [] } = useAllSuppliersQuery();
	const { data: users = [] } = useAllUsersQuery({
		designation: DesignationNameEnum.PROCUREMENT_HANDLER,
	});
	const { data: allItems = [] } = useAllItemsQuery({});
	const { data: uoms = [] } = useAllUomsQuery();
	const { data: requisitionsData } = useRequisitionsQuery({
		page: 1,
		limit: 100,
	});
	const requisitions = requisitionsData?.data ?? [];

	// Memoized options
	const orgOptions = useMemo(
		() => organisations.map((o) => ({ label: o.name, value: o.id })),
		[organisations]
	);
	const siteOptions = useMemo(
		() => sites.map((s) => ({ label: s.name, value: s.id })),
		[sites]
	);
	const categoryOptions = useMemo(
		() => categories.map((c) => ({ label: c.name, value: c.id })),
		[categories]
	);
	const supplierOptions = useMemo(
		() => suppliers.map((s) => ({ label: s.name, value: s.id })),
		[suppliers]
	);
	const userOptions = useMemo(
		() => users.map((u) => ({ label: u.name, value: u.id })),
		[users]
	);
	const itemOptions = useMemo(
		() =>
			allItems.map((i) => ({
				label: `${i.code} — ${i.name}`,
				value: i.id,
			})),
		[allItems]
	);
	const uomOptions = useMemo(
		() => uoms.map((u) => ({ label: u.uom, value: u.uom })),
		[uoms]
	);
	const requisitionOptions = useMemo(
		() =>
			requisitions.map((r) => ({
				label: r.requisitionNumber,
				value: r.id,
			})),
		[requisitions]
	);

	const goBack = useCallback(() => {
		if (isEditMode && cashPurchase) {
			router.push(`/cash-purchases/view/${cashPurchase.id}`);
		} else {
			router.push('/cash-purchases');
		}
	}, [isEditMode, cashPurchase, router]);

	const goBackAfterSave = useCallback(() => {
		allowNextNavigation();
		goBack();
	}, [goBack]);

	const onSubmit = useCallback(
		(data: CreateCashPurchaseInput) => {
			if (isEditMode && cashPurchase) {
				updateMutation.mutate(
					{
						id: cashPurchase.id,
						data: { ...data, removeReceipt: receiptRemoved },
						receipt: pendingReceipt,
					},
					{ onSuccess: goBackAfterSave }
				);
			} else {
				createMutation.mutate(
					{ data, receipt: pendingReceipt },
					{ onSuccess: goBackAfterSave }
				);
			}
		},
		[
			isEditMode,
			cashPurchase,
			pendingReceipt,
			receiptRemoved,
			createMutation,
			updateMutation,
			goBackAfterSave,
		]
	);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		document
			.getElementById('cash-purchase-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const breadcrumbLabel =
		mode === 'create' ? 'New Cash Purchase' : 'Edit Cash Purchase';

	return (
		<>
			<UnsavedChangesGuard when={isDirty} />
			<PageHeader
				breadcrumbs={['Procurement', 'Cash Purchases', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						title={
							mode === 'create' ? 'Add cash purchase' : 'Edit cash purchase'
						}
						subtitle={
							mode === 'create'
								? 'Log a new ad-hoc local buy.'
								: 'Update the cash purchase details below.'
						}
						isDirty={isDirty}
						actions={
							<div className='flex items-center gap-2'>
								<Button variant='outline' onClick={goBack} disabled={isSaving}>
									Cancel
								</Button>
								<LoadingButton
									onClick={triggerSubmit}
									isLoading={isSaving}
									disabled={(isEditMode && !isDirty) || isSaving}
									className='text-white'
								>
									{!isSaving && <Save className='size-4 mr-1.5' />}
									{isEditMode ? 'Save changes' : 'Create'}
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
								id='cash-purchase-form'
								onSubmit={handleSubmit}
								className='space-y-6'
							>
								<RequisitionSection
									form={form}
									requisitionOptions={requisitionOptions}
								/>
								<PurchaseDetailsSection
									form={form}
									isEditMode={isEditMode}
									cashPurchase={cashPurchase}
									orgOptions={orgOptions}
									siteOptions={siteOptions}
									categoryOptions={categoryOptions}
									supplierOptions={supplierOptions}
									userOptions={userOptions}
								/>
								<ItemsSection
									form={form}
									itemOptions={itemOptions}
									uomOptions={uomOptions}
								/>
								<ReceiptNotesSection
									form={form}
									cashPurchase={cashPurchase}
									pendingReceipt={pendingReceipt}
									onReceiptChange={setPendingReceipt}
									receiptRemoved={receiptRemoved}
									onReceiptRemoved={setReceiptRemoved}
								/>
							</form>
						</Form>
					)}
				</div>
			</div>
		</>
	);
}
