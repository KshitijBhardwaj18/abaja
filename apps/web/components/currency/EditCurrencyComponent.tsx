'use client';

import { useParams } from 'next/navigation';
import { useCurrencyQuery } from '@/queries';
import { CurrencyFormPage } from './form/CurrencyFormPage';

export function EditCurrencyComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: currency, isLoading } = useCurrencyQuery(id);

	return (
		<CurrencyFormPage mode='edit' currency={currency} isLoading={isLoading} />
	);
}
