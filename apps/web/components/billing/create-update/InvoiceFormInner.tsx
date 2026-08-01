'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PERMISSIONS } from '@repo/constants';
import { DesignationNameEnum } from '@repo/enums';
import { CreateSupplierInvoiceSchema } from '@repo/schemas';
import type {
	CreateSupplierInvoiceInput,
	SupplierInvoiceType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Form } from '@repo/ui/components/form';
import { hasAnyPermission } from '@repo/utils';
import { Check, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useAuth } from '@/contexts/AuthContext';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateInvoiceMutation, useUpdateInvoiceMutation } from '@/queries';
import { getInvoiceCloseState } from '../billing-close-state';
import { getInvoiceFormDefaults } from '../invoice-form-defaults';
import { AmountsSection } from './sections/AmountsSection';
import { InvoiceDetailsSection } from './sections/InvoiceDetailsSection';
import { LinkPoSection } from './sections/LinkPoSection';
import { PaymentSection } from './sections/PaymentSection';

interface InvoiceFormInnerProps {
	mode: 'create' | 'edit';
	invoice?: SupplierInvoiceType | null;
	initialPurchaseOrderId?: string;
	onCancel: () => void;
}

export function InvoiceFormInner({
	mode,
	invoice,
	initialPurchaseOrderId,
	onCancel,
}: InvoiceFormInnerProps) {
	const router = useRouter();
	const user = useAuth();
	const isEditMode = mode === 'edit';
	const [isDirty, setIsDirty] = useState(false);
	const [totalWithVatRo, setTotalWithVatRo] = useState(0);
	const [pendingSubmitData, setPendingSubmitData] =
		useState<CreateSupplierInvoiceInput | null>(null);
	const createMutation = useCreateInvoiceMutation();
	const updateMutation = useUpdateInvoiceMutation();
	const isSaving = createMutation.isPending || updateMutation.isPending;
	// Closing is per-persona (see billing-close-state.ts) - a Handler who has
	// closed their own side must not be able to keep editing the invoice just
	// because Accounts hasn't closed theirs yet.
	const closeState =
		isEditMode && invoice
			? getInvoiceCloseState(invoice, user.permissions)
			: { closedForViewer: false, label: null };
	const isClosedForMe = closeState.closedForViewer;
	// Raising the invoice (which PO it's for, invoice number/dates, amounts)
	// is the Handler's job; Accounts only confirms payments (see
	// PaymentSection's canEditScheduleFields for the same split at the
	// payment-row level). Purchase Head can edit everything.
	const canEditInvoiceFields =
		hasAnyPermission(user.permissions, PERMISSIONS.BILLING_CLOSE.value) ||
		user?.designation?.name === DesignationNameEnum.PURCHASE_HEAD;

	const form = useForm<CreateSupplierInvoiceInput>({
		resolver: zodResolver(CreateSupplierInvoiceSchema),
		defaultValues: {
			...getInvoiceFormDefaults(invoice),
			...(initialPurchaseOrderId && !invoice
				? { purchaseOrderId: initialPurchaseOrderId }
				: {}),
		},
	});
	// The rest of the form only makes sense once a PO has been picked -
	// there's nothing to prefill amounts/payment terms from before that.
	const purchaseOrderId = form.watch('purchaseOrderId');
	const hasSelectedPo = !!purchaseOrderId;

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const handlePoDetailsChange = useCallback(
		(details: {
			paymentTerms: string | null;
			currency: string | null;
			rateToOmanRial: number | null;
		}) => {
			if (details.currency) {
				form.setValue('currency', details.currency, { shouldDirty: false });
			}
			if (details.rateToOmanRial && !form.getValues('exchangeRate')) {
				form.setValue('exchangeRate', details.rateToOmanRial, {
					shouldDirty: false,
				});
			}
		},
		[form]
	);

	const submitInvoice = (data: CreateSupplierInvoiceInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push(`/billing/po/${data.purchaseOrderId}`);
		};

		if (isEditMode && invoice) {
			updateMutation.mutate({ id: invoice.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	// Payments don't carry their own exchange rate - a payment logged in a
	// currency other than OMR and other than this invoice's own currency
	// still gets converted using this invoice's exchange rate (see
	// PaymentSection's paidSoFarRo and the backend's computeStatus), which
	// may not be the right rate for that payment's actual currency. Warn
	// before saving rather than silently using it.
	const mismatchedCurrencyPayment = (
		data: CreateSupplierInvoiceInput
	): string | null => {
		const invoiceCurrency = data.currency;
		const mismatched = (data.payments ?? []).find(
			(p) => p.currency !== 'OMR' && p.currency !== invoiceCurrency
		);
		return mismatched?.currency ?? null;
	};

	const onSubmit = (data: CreateSupplierInvoiceInput) => {
		const mismatchedCurrency = mismatchedCurrencyPayment(data);
		if (mismatchedCurrency) {
			setPendingSubmitData(data);
			return;
		}
		submitInvoice(data);
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('invoice-form') as HTMLFormElement
		)?.requestSubmit();
	};

	return (
		<>
			<UnsavedChangesGuard when={isDirty} />
			<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
				<FormPageHeader
					title={isEditMode ? 'Edit supplier invoice' : 'New supplier invoice'}
					subtitle={
						isEditMode
							? 'Update invoice, amount and payment details.'
							: 'First, choose the order this invoice is for.'
					}
					isDirty={isDirty}
					actions={
						<div className='flex items-center gap-2'>
							<Button variant='outline' onClick={onCancel}>
								Cancel
							</Button>
							<LoadingButton
								onClick={triggerSubmit}
								isLoading={isSaving}
								disabled={
									(isEditMode && !isDirty) ||
									(!isEditMode && !hasSelectedPo) ||
									isSaving ||
									isClosedForMe
								}
								className='text-white'
							>
								{!isSaving && <Check className='size-4 mr-1.5' />}
								{isEditMode ? 'Save changes' : 'Save'}
							</LoadingButton>
						</div>
					}
				/>
			</div>

			<div className='p-6 space-y-6'>
				{isClosedForMe && (
					<div className='flex items-center gap-2 rounded-md bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 px-3 py-2 text-sm text-green-800 dark:text-green-400'>
						<CheckCircle2 className='size-4 shrink-0' />
						This invoice is{' '}
						<span className='font-semibold'>
							{closeState.label === 'Closed'
								? 'closed'
								: `closed by ${closeState.label === 'Accounts closed' ? 'Accounts' : 'the Handler'}`}
						</span>{' '}
						- read only. Reopen it from the PO page to make changes.
					</div>
				)}
				<Form {...form}>
					<form id='invoice-form' onSubmit={handleSubmit}>
						<fieldset disabled={isClosedForMe} className='space-y-6 min-w-0'>
							<fieldset
								disabled={!canEditInvoiceFields}
								className='space-y-6 min-w-0'
							>
								<LinkPoSection
									form={form}
									isEditMode={isEditMode}
									poNumber={invoice?.purchaseOrder?.poNumber}
									onPoDetailsChange={handlePoDetailsChange}
									disabled={!canEditInvoiceFields}
								/>
								{hasSelectedPo && (
									<>
										<InvoiceDetailsSection
											form={form}
											disabled={!canEditInvoiceFields}
										/>
										<AmountsSection
											form={form}
											onTotalWithVatRoChange={setTotalWithVatRo}
											disabled={!canEditInvoiceFields}
										/>
									</>
								)}
							</fieldset>
							{hasSelectedPo && (
								<PaymentSection form={form} totalWithVatRo={totalWithVatRo} />
							)}
						</fieldset>
					</form>
				</Form>
			</div>

			<ConfirmDialog
				open={!!pendingSubmitData}
				onOpenChange={(open) => {
					if (!open) setPendingSubmitData(null);
				}}
				title='Currency mismatch in payment log'
				description={`One or more logged payments are in ${
					pendingSubmitData
						? mismatchedCurrencyPayment(pendingSubmitData)
						: 'a different'
				}, which doesn't match this invoice's own currency. They'll be converted using this invoice's exchange rate (1 ${pendingSubmitData?.currency ?? ''} → OMR), which may not be the right rate for that currency. Continue anyway?`}
				confirmLabel='Yes, save anyway'
				confirmVariant='destructive'
				isPending={isSaving}
				onConfirm={() => {
					if (pendingSubmitData) {
						submitInvoice(pendingSubmitData);
					}
					setPendingSubmitData(null);
				}}
			/>
		</>
	);
}
