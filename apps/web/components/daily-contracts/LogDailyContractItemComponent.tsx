'use client';

import type { LogDailyContractItemInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Save } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useAllItemsQuery,
	useAllUomsQuery,
	useDailyContractsQuery,
	useLogDailyContractItemMutation,
} from '@/queries';
import { LogItemForm } from './form/log-item-form';

const FORM_ID = 'log-daily-contract-item-form';

export function LogDailyContractItemComponent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [dailyContractId, setDailyContractId] = useState(
		searchParams.get('contractId') ?? ''
	);

	const logMutation = useLogDailyContractItemMutation();
	const isSaving = logMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	// Data queries
	const { data: contractsData } = useDailyContractsQuery({ limit: 100 });
	const contracts = contractsData?.data ?? [];
	const { data: allItems = [] } = useAllItemsQuery({});
	const { data: uoms = [] } = useAllUomsQuery();

	// Memoized options
	const contractOptions = useMemo(
		() =>
			contracts.map((c) => ({
				label: `${c.dcNumber}${c.supplier ? ` \u00B7 ${c.supplier.name}` : ''}`,
				value: c.id,
			})),
		[contracts]
	);

	const itemOptions = useMemo(
		() =>
			allItems.map((i) => ({
				label: `${i.code} \u2014 ${i.name}`,
				value: i.id,
			})),
		[allItems]
	);

	const uomOptions = useMemo(
		() => uoms.map((u) => ({ label: u.uom, value: u.uom })),
		[uoms]
	);

	const handleCancel = useCallback(() => {
		router.push('/daily-contracts');
	}, [router]);

	const handleSubmit = useCallback(
		(data: LogDailyContractItemInput) => {
			if (!dailyContractId) return;
			logMutation.mutate(
				{ dailyContractId, data },
				{
					onSuccess: () => {
						allowNextNavigation();
						router.push(`/daily-contracts/view/${dailyContractId}`);
					},
				}
			);
		},
		[dailyContractId, logMutation, router]
	);

	const triggerSubmit = () => {
		document
			.getElementById(FORM_ID)
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	return (
		<>
			<PageHeader
				breadcrumbs={['Procurement', 'Daily Contracts', 'Log Order Item']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						title='Log order item'
						subtitle='Pick the daily contract (PO) to log this item against.'
						isDirty={isDirty}
						actions={
							<div className='flex items-center gap-2'>
								<Button
									variant='outline'
									onClick={handleCancel}
									disabled={isSaving}
								>
									Cancel
								</Button>
								<LoadingButton
									onClick={triggerSubmit}
									isLoading={isSaving}
									disabled={!dailyContractId || isSaving}
									className='text-white'
								>
									{!isSaving && <Save className='size-4 mr-1.5' />}
									Log item
								</LoadingButton>
							</div>
						}
					/>
				</div>
				<div className='p-6 space-y-6'>
					<LogItemForm
						formId={FORM_ID}
						contractOptions={contractOptions}
						dailyContractId={dailyContractId}
						onContractChange={setDailyContractId}
						itemOptions={itemOptions}
						allItems={allItems}
						uomOptions={uomOptions}
						onSubmit={handleSubmit}
						onDirtyChange={setIsDirty}
					/>
				</div>
			</div>
		</>
	);
}
