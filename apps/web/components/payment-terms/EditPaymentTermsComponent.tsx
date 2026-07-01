'use client';

import { useParams } from 'next/navigation';
import { usePayTermQuery } from '@/queries';
import { PayTermFormPage } from './form/payment-terms-form';

export function EditPaymentTermsComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: payTerm, isLoading } = usePayTermQuery(id);

	return (
		<PayTermFormPage mode='edit' payTerm={payTerm} isLoading={isLoading} />
	);
}
