'use client';
import { Skeleton } from '@repo/ui/components/skeleton';
import { OnboardingWizard } from '@repo/ui/onboarding/OnboardingWizard';
import { SupplierAuditTrail } from '@/components/onboarding/SupplierAuditTrail';
import { PageHeader } from '@/components/page-header';
import {
	useOnboardingQuery,
	useSaveAddressesMutation,
	useSaveCompanyMutation,
	useSaveContactsMutation,
	useSubmitForReviewMutation,
} from '@/queries/onboarding.query';

export default function OnboardingContainer() {
	const { data, isLoading, isError } = useOnboardingQuery();
	const company = useSaveCompanyMutation();
	const contacts = useSaveContactsMutation();
	const addresses = useSaveAddressesMutation();
	const submit = useSubmitForReviewMutation();
	const isSaving =
		company.isPending ||
		contacts.isPending ||
		addresses.isPending ||
		submit.isPending;

	return (
		<>
			<PageHeader breadcrumbs={['Onboarding']} />
			<div className='flex-1 overflow-y-auto p-6'>
				{isLoading && (
					<div className='space-y-4'>
						<Skeleton className='h-28 w-full' />
						<Skeleton className='h-96 w-full' />
					</div>
				)}
				{!isLoading && (isError || !data) && (
					<div className='flex items-center justify-center'>
						<p className='text-muted-foreground'>
							Could not load your onboarding. Please refresh.
						</p>
					</div>
				)}
				{!isLoading && data && (
					<OnboardingWizard
						data={data}
						onSaveCompany={company.mutateAsync}
						onSaveContacts={contacts.mutateAsync}
						onSaveAddresses={addresses.mutateAsync}
						onSubmitForReview={submit.mutateAsync}
						isSaving={isSaving}
						auditTrail={
							<SupplierAuditTrail
								id={data.supplier.id}
								code={data.supplier.code}
							/>
						}
					/>
				)}
			</div>
		</>
	);
}
