'use client';

import { useSearchParams } from 'next/navigation';
import { InvoiceFormPage } from './InvoiceFormPage';

export function CreateInvoiceComponent() {
	const searchParams = useSearchParams();
	const initialPurchaseOrderId = searchParams.get('poId') ?? undefined;

	return (
		<InvoiceFormPage
			mode='create'
			initialPurchaseOrderId={initialPurchaseOrderId}
		/>
	);
}
