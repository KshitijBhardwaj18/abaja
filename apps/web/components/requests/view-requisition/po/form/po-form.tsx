'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PurchaseOrderSchema } from '@repo/schemas';
import type { CreatePurchaseOrderInput, PurchaseOrderType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { Form } from '@repo/ui/components/form';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useUpdatePoMutation } from '@/queries';
import { PoHeaderSection } from './po-header-section';
import { PoLineItemsSection } from './po-line-items-section';
import { PoShippingSection } from './po-shipping-section';
import { PoTermsSection } from './po-terms-section';

function toFormDate(date: string | Date | null | undefined): string {
	if (!date) return '';
	const d = typeof date === 'string' ? new Date(date) : date;
	return d.toISOString().split('T')[0] ?? '';
}

function poToFormValues(po: PurchaseOrderType): CreatePurchaseOrderInput {
	return {
		poDate: toFormDate(po.poDate),
		requisitionNumber: po.requisitionNumber,
		isoDocumentRef: po.isoDocumentRef ?? '',
		letterheadOrganisationId: po.letterheadOrganisationId ?? null,
		deliveryRequiredBy: toFormDate(po.deliveryRequiredBy),
		currency: po.currency ?? 'OMR',
		rateToOmanRial: po.rateToOmanRial ? Number(po.rateToOmanRial) : undefined,
		toSupplier: po.toSupplier ?? '',
		toSupplierAddress: po.toSupplierAddress ?? '',
		masterSupplierId: po.masterSupplier?.id ?? null,
		correspondenceOrgName: po.correspondenceOrgName ?? '',
		correspondenceAddress: po.correspondenceAddress ?? '',
		deliveryTo: po.deliveryTo ?? '',
		subject: po.subject ?? '',
		lineItems: po.polines.map((l) => ({
			id: l.id,
			rfqLineId: l.rfqLineId,
			requisitionLineId: l.requisitionLineId,
			srNo: l.srNo,
			productName: l.productName,
			hsCode: l.hsCode ?? '',
			needByDate: toFormDate(l.needByDate),
			quantity: Number(l.quantity),
			unitRate: Number(l.unitRate),
			vatPct: l.vatPct ? Number(l.vatPct) : 0,
			lineTotal: Number(l.lineTotal),
			itemId: l.itemId ?? '',
			importDocumentId: l.importDocumentId ?? null,
		})),
		supplierDiscountPercentage: po.supplierDiscountPercentage
			? Number(po.supplierDiscountPercentage)
			: 0,
		additionalCharges: (po.additionalCharges ?? []).map((c) => ({
			id: c.id,
			srNo: c.srNo,
			label: c.label,
			amount: Number(c.amount),
		})),
		subtotal: Number(po.subtotal),
		vatAmount: Number(po.vatAmount),
		totalAmount: Number(po.totalAmount),
		modeOfTransport: po.modeOfTransport ?? '',
		deliveryTerms: po.deliveryTerms ?? '',
		inspectionTerms: po.inspectionTerms ?? '',
		paymentTerms: po.paymentTerms ?? '',
		confirmationWriteup: po.confirmationWriteup ?? '',
		termsAndConditions: po.termsAndConditions ?? [],
		documentsRequired: po.documentsRequired ?? [],
	};
}

interface PoFormProps {
	po: PurchaseOrderType;
	readOnly?: boolean;
	onSaveStateChange?: (state: { isDirty: boolean; isSaving: boolean }) => void;
	// Lets the parent keep a live snapshot of unsaved edits, so switching to
	// the Preview tab (a separate, unmounted view) can still reflect what the
	// user just typed instead of only showing the last-saved server data.
	onValuesChange?: (values: CreatePurchaseOrderInput) => void;
}

export function PoForm({
	po,
	readOnly,
	onSaveStateChange,
	onValuesChange,
}: PoFormProps) {
	const updatePo = useUpdatePoMutation();

	const defaultValues = useMemo(() => poToFormValues(po), [po]);

	const form = useForm<CreatePurchaseOrderInput>({
		resolver: zodResolver(PurchaseOrderSchema),
		defaultValues,
	});

	useEffect(() => {
		form.reset(poToFormValues(po));
	}, [po, form]);

	const isDirty = form.formState.isDirty;
	const isSaving = updatePo.isPending;
	const liveValues = form.watch();

	useEffect(() => {
		onSaveStateChange?.({ isDirty, isSaving });
	}, [isDirty, isSaving, onSaveStateChange]);

	// form.watch() returns a new object reference every render, so depending
	// on `liveValues` directly would fire this on every keystroke-unrelated
	// re-render too. Comparing a serialized snapshot in a ref (and running
	// with no dependency array) reports actual value changes only, without
	// lying to the exhaustive-deps rule about what the effect depends on.
	const lastReportedRef = useRef<string | null>(null);
	useEffect(() => {
		const snapshot = JSON.stringify(liveValues);
		if (snapshot === lastReportedRef.current) return;
		lastReportedRef.current = snapshot;
		onValuesChange?.(liveValues);
	});

	const onSubmit = (data: CreatePurchaseOrderInput) => {
		updatePo.mutate({ poId: po.id, data });
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Card className='rounded-2xl p-4 gap-0 shadow-none'>
			<Form {...form}>
				<form onSubmit={handleSubmit} id='po-form' className='space-y-6'>
					<fieldset disabled={readOnly}>
						<div className='space-y-6'>
							<PoHeaderSection form={form} po={po} />
							<PoLineItemsSection form={form} po={po} />
							<PoShippingSection form={form} />
							<PoTermsSection form={form} />
						</div>
					</fieldset>
				</form>
			</Form>
		</Card>
	);
}
