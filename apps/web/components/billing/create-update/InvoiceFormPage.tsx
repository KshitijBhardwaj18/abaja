'use client';

import type { SupplierInvoiceType } from '@repo/types';
import { useRouter } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { InvoiceFormInner } from './InvoiceFormInner';

interface InvoiceFormPageProps {
	mode: 'create' | 'edit';
	invoice?: SupplierInvoiceType | null;
	isLoading?: boolean;
	initialPurchaseOrderId?: string;
}

export function InvoiceFormPage({
	mode,
	invoice,
	isLoading,
	initialPurchaseOrderId,
}: InvoiceFormPageProps) {
	const router = useRouter();
	const breadcrumbLabel = mode === 'create' ? 'New Invoice' : 'Edit Invoice';
	const cancelHref = invoice
		? `/billing/po/${invoice.purchaseOrderId}`
		: initialPurchaseOrderId
			? `/billing/po/${initialPurchaseOrderId}`
			: '/billing';

	return (
		<>
			<PageHeader breadcrumbs={['Billing', breadcrumbLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto'>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<InvoiceFormInner
						key={invoice?.id ?? 'new'}
						mode={mode}
						invoice={invoice}
						initialPurchaseOrderId={initialPurchaseOrderId}
						onCancel={() => router.push(cancelHref)}
					/>
				)}
			</div>
		</>
	);
}
