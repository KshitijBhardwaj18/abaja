'use client';

import { Card } from '@repo/ui/components/card';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPayTermsQuery } from '@/queries';

interface FreightPoPaymentTermsProps {
	form: UseFormReturn;
	readOnly: boolean;
}

export function FreightPoPaymentTerms({
	form,
	readOnly,
}: FreightPoPaymentTermsProps) {
	const { data: allPayTerms = [] } = useAllPayTermsQuery();
	const options = useMemo(
		() =>
			allPayTerms
				.filter((p) => p.isActive)
				.map((p) => ({
					value: p.code,
					label: `${p.code} — ${p.description}`,
				})),
		[allPayTerms]
	);

	const value = form.watch('paymentTerms') ?? '';

	return (
		<Card className='rounded-2xl shadow-none p-5 gap-0'>
			<h3 className='text-sm font-semibold mb-3'>Payment terms</h3>
			{readOnly ? (
				<p className='text-sm text-muted-foreground'>• {value || '—'}</p>
			) : (
				<SearchableSelect
					options={options}
					value={value || undefined}
					onChange={(v) =>
						form.setValue('paymentTerms', v, {
							shouldDirty: true,
						})
					}
					placeholder='Select payment terms'
					searchPlaceholder='Search...'
					emptyMessage='No payment terms found.'
				/>
			)}
		</Card>
	);
}
