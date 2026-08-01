'use client';

import { useParams } from 'next/navigation';
import { useCashPurchaseQuery } from '@/queries';
import { CashPurchaseFormPage } from './form/cash-purchase-form';

export function EditCashPurchaseComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: cashPurchase, isLoading } = useCashPurchaseQuery(id);

	return (
		<CashPurchaseFormPage
			mode='edit'
			cashPurchase={cashPurchase}
			isLoading={isLoading}
		/>
	);
}
