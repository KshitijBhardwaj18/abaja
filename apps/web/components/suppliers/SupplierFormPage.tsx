'use client';

import type { SupplierInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { Save, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateSupplierMutation } from '@/queries';
import { SupplierForm } from './SupplierForm';

export function SupplierFormPage() {
	const router = useRouter();
	const { mutate: createSupplier, isPending } = useCreateSupplierMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: SupplierInput) => {
		createSupplier(data, {
			onSuccess: () => {
				allowNextNavigation();
				router.push('/suppliers');
			},
		});
	};

	const triggerSubmit = () => {
		(
			document.getElementById('supplier-form') as HTMLFormElement
		)?.requestSubmit();
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Supplier Master', 'Onboard']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title='Onboard supplier'
					subtitle='Add a new supplier to the system.'
					isDirty={isDirty}
					actions={
						<LoadingButton
							onClick={triggerSubmit}
							isLoading={isPending}
							disabled={isPending}
							className='text-white'
						>
							{!isPending && <Save className='size-4 mr-1.5' />}
							Onboard supplier
						</LoadingButton>
					}
				/>
				<Card className='overflow-hidden shadow-none px-0 pt-0'>
					<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
						<CardTitle className='flex items-center gap-2 text-base'>
							<Users className='size-5 text-primary' />
							Supplier Details
						</CardTitle>
					</CardHeader>
					<CardContent className='pt-0'>
						<SupplierForm onSubmit={handleSubmit} onDirtyChange={setIsDirty} />
					</CardContent>
				</Card>
			</div>
		</>
	);
}
