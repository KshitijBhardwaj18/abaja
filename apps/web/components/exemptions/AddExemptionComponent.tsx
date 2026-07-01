'use client';

import type { ExemptionFormValues } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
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
				router.push('/master-data/exemptions');
				return;
			}
		}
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
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title='Add exemption'
					subtitle='Fill in the details below to register a new customs duty exemption.'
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
				<ExemptionForm onSubmit={handleSubmit} />
			</div>
		</>
	);
}
