'use client';

import { PERMISSIONS, ROLES } from '@repo/constants';
import { Skeleton } from '@repo/ui/components/skeleton';
import { OnboardingWizard } from '@repo/ui/onboarding/OnboardingWizard';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { SupplierAuditTrail } from '@/components/suppliers/SupplierAuditTrail';
import { useAuth } from '@/contexts/AuthContext';
import {
	useReviewSupplierMutation,
	useSaveSupplierAddressesMutation,
	useSaveSupplierCompanyMutation,
	useSaveSupplierContactsMutation,
	useSubmitSupplierForReviewMutation,
	useSupplierOnboardingQuery,
} from '@/queries/supplier-onboarding.query';

export function SupplierOnboardingDetail({
	supplierId,
}: {
	supplierId: string;
}) {
	const user = useAuth();
	const canEdit =
		user?.role === ROLES.SYSTEM_ADMIN ||
		Boolean(user?.permissions?.includes(PERMISSIONS.SUPPLIERS_UPDATE.value));
	const { data, isLoading, isError } = useSupplierOnboardingQuery(supplierId);
	const company = useSaveSupplierCompanyMutation(supplierId);
	const contacts = useSaveSupplierContactsMutation(supplierId);
	const addresses = useSaveSupplierAddressesMutation(supplierId);
	const submit = useSubmitSupplierForReviewMutation(supplierId);
	const review = useReviewSupplierMutation(supplierId);
	const isSaving =
		company.isPending ||
		contacts.isPending ||
		addresses.isPending ||
		submit.isPending ||
		review.isPending;

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Supplier Master', 'Onboarding']}
			/>
			<div className='flex-1 overflow-y-auto p-6'>
				<Link
					href='/suppliers'
					className='text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-1.5 text-sm'
				>
					<ArrowLeft className='size-4' />
					Back to suppliers
				</Link>

				{isLoading && (
					<div className='space-y-4'>
						<Skeleton className='h-28 w-full' />
						<Skeleton className='h-96 w-full' />
					</div>
				)}
				{!isLoading && (isError || !data) && (
					<p className='text-muted-foreground'>
						Could not load this supplier's onboarding. Please try again.
					</p>
				)}
				{!isLoading && data && (
					<OnboardingWizard
						data={data}
						onSaveCompany={company.mutateAsync}
						onSaveContacts={contacts.mutateAsync}
						onSaveAddresses={addresses.mutateAsync}
						onSubmitForReview={canEdit ? submit.mutateAsync : undefined}
						onReview={canEdit ? review.mutateAsync : undefined}
						isSaving={isSaving}
						readOnly={!canEdit}
						auditTrail={
							<SupplierAuditTrail id={supplierId} code={data.supplier.code} />
						}
					/>
				)}
			</div>
		</>
	);
}
