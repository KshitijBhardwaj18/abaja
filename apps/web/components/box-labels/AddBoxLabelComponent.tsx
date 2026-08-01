'use client';

import type { BoxLabelFormValues } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateBoxLabelMutation } from '@/queries';
import { BoxLabelForm } from './box-label-form';

export function AddBoxLabelComponent() {
	const router = useRouter();
	const { mutate: createBoxLabel, isPending } = useCreateBoxLabelMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: BoxLabelFormValues) => {
		createBoxLabel(
			{ ...data, isActive: data.isActive ?? true },
			{
				onSuccess: () => {
					allowNextNavigation();
					router.push('/master-data/box-labels');
				},
			}
		);
	};

	const triggerSubmit = () => {
		document
			.getElementById('box-label-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Box / Labels', 'Add Box/Label']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title='Add Box/Label'
					subtitle='Fill in the details below to register a new box/label specification.'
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
							Save Changes
						</Button>
					}
				/>
				<BoxLabelForm onSubmit={handleSubmit} onDirtyChange={setIsDirty} />
			</div>
		</>
	);
}
