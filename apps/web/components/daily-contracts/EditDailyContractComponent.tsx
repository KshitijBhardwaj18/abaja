'use client';

import { useParams } from 'next/navigation';
import { useDailyContractQuery } from '@/queries';
import { DailyContractFormPage } from './form/daily-contract-form';

export function EditDailyContractComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: dailyContract, isLoading } = useDailyContractQuery(id);

	return (
		<DailyContractFormPage
			mode='edit'
			dailyContract={dailyContract}
			isLoading={isLoading}
		/>
	);
}
