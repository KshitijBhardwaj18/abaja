'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FreightPoFormSchema } from '@repo/schemas';
import type { FreightPoDetailType, SaveFreightPoPayload } from '@repo/types';
import { formatDate } from '@repo/utils';
import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { FreightPoCargo } from './FreightPoCargo';
import { FreightPoDocumentsRequired } from './FreightPoDocumentsRequired';
import { FreightPoHeader } from './FreightPoHeader';
import { FreightPoPaymentTerms } from './FreightPoPaymentTerms';
import { FreightPoStamp } from './FreightPoStamp';
import { FreightPoTermsConditions } from './FreightPoTermsConditions';

interface FreightPoFormProps {
	po: FreightPoDetailType;
	readOnly: boolean;
	onSaveStateChange: (state: { isDirty: boolean; isSaving: boolean }) => void;
	onSubmit: (data: SaveFreightPoPayload) => void;
	isSaving: boolean;
}

export function FreightPoForm({
	po,
	readOnly,
	onSaveStateChange,
	onSubmit,
	isSaving,
}: FreightPoFormProps) {
	const form = useForm({
		resolver: zodResolver(FreightPoFormSchema),
		defaultValues: {
			etdDate: formatDate(po.etdDate, 'yyyy-MM-dd') ?? '',
			etaDate: formatDate(po.etaDate, 'yyyy-MM-dd') ?? '',
			subject: po.subject ?? '',
			documentRef: po.documentRef ?? '',
			paymentTerms: po.paymentTerms ?? '',
			termsAndConditions: po.termsAndConditions ?? [],
			documentTypeIds: po.requiredDocuments?.map((d) => d.documentTypeId) ?? [],
		},
	});

	const isDirty = form.formState.isDirty;

	useEffect(() => {
		onSaveStateChange({ isDirty, isSaving });
	}, [isDirty, isSaving, onSaveStateChange]);

	const handleFormSubmit = useCallback(
		(values: Record<string, unknown>) => {
			onSubmit(values as SaveFreightPoPayload);
		},
		[onSubmit]
	);

	const handleSubmit = useSubmitWithErrorFocus(form, handleFormSubmit);

	return (
		<form id='freight-po-form' onSubmit={handleSubmit} className='space-y-4'>
			<FreightPoHeader po={po} form={form} readOnly={readOnly} />
			<FreightPoCargo po={po} />
			<FreightPoPaymentTerms form={form} readOnly={readOnly} />
			<FreightPoTermsConditions form={form} readOnly={readOnly} />
			<FreightPoDocumentsRequired form={form} readOnly={readOnly} />
			<FreightPoStamp po={po} />
		</form>
	);
}
