'use client';

import { useParams } from 'next/navigation';
import { useInvoiceQuery } from '@/queries';
import { InvoiceFormPage } from './InvoiceFormPage';

export function UpdateInvoiceComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: invoice, isLoading, isPending } = useInvoiceQuery(id);

	return (
		<InvoiceFormPage
			mode='edit'
			invoice={invoice}
			isLoading={isLoading || isPending}
		/>
	);
}
