'use client';

import type { ExemptionFormValues } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useCreateExemptionMutation,
	useUploadExemptionAttachmentMutation,
} from '@/queries';
import { ExemptionForm } from './exemption-form';

export function AddExemptionComponent() {
	const router = useRouter();
	const { mutateAsync: createExemption, isPending } =
		useCreateExemptionMutation();
	const { mutateAsync: uploadAttachment } =
		useUploadExemptionAttachmentMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = async (data: ExemptionFormValues) => {
		const { attachment, ...exemptionData } = data;
		const result = await createExemption({
			...exemptionData,
			isActive: exemptionData.isActive ?? true,
		});
		if (attachment && result?.id) {
			try {
				await uploadAttachment({ exemptionId: result.id, file: attachment });
			} catch {
				toast.error(
					'Exemption saved but attachment upload failed. Please try uploading again.'
				);
				allowNextNavigation();
				router.push('/master-data/exemptions');
				return;
			}
		}
		allowNextNavigation();
		router.push('/master-data/exemptions');
	};

	const triggerSubmit = () => {
		document
			.getElementById('exemption-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Exemptions', 'Add Exemption']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						title='Add exemption'
						subtitle='Fill in the details below to register a new customs duty exemption.'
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
								Save exemption
							</Button>
						}
					/>
				</div>
				<div className='p-6 space-y-6'>
					<ExemptionForm onSubmit={handleSubmit} onDirtyChange={setIsDirty} />
				</div>
			</div>
		</>
	);
}
