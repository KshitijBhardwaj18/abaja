'use client';

import type { CartonFormValues } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateCartonMutation } from '@/queries';
import { CartonForm } from './carton-form';

export function AddCartonComponent() {
	const router = useRouter();
	const { mutate: createCarton, isPending } = useCreateCartonMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: CartonFormValues) => {
		createCarton(
			{ ...data, isActive: data.isActive ?? true },
			{
				onSuccess: () => {
					allowNextNavigation();
					router.push('/master-data/cartons');
				},
			}
		);
	};

	const triggerSubmit = () => {
		document
			.getElementById('carton-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Carton', 'Add Carton']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title='Add carton'
					subtitle='Fill in the details below to register a new carton specification.'
					isDirty={isDirty}
					actions={
						<Button
							onClick={triggerSubmit}
							disabled={isPending}
							className='text-white'
						>
							{isPending ? (
								<Loader2 className='size-4 mr-1.5 animate-spin' />
							) : (
								<Save className='size-4 mr-1.5' />
							)}
							Save carton
						</Button>
					}
				/>
				<CartonForm onSubmit={handleSubmit} onDirtyChange={setIsDirty} />
			</div>
		</>
	);
}
