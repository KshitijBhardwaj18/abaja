'use client';

import type { PermitFormValues } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import {
	useCreatePermitMutation,
	useUploadPermitAttachmentMutation,
} from '@/queries';
import { PermitForm } from './permit-form';

export function AddPermitComponent() {
	const router = useRouter();
	const { mutate: createPermit, isPending } = useCreatePermitMutation();
	const { mutateAsync: uploadAttachment } = useUploadPermitAttachmentMutation();

	const handleSubmit = (data: PermitFormValues) => {
		const { attachment, ...permitData } = data;
		createPermit(
			{ ...permitData, isActive: permitData.isActive ?? true },
			{
				onSuccess: async (res) => {
					if (attachment) {
						try {
							await uploadAttachment({ permitId: res.id, file: attachment });
						} catch {
							toast.error(
								'Permit saved but attachment upload failed. Please try uploading again.'
							);
						}
					}
					router.push('/master-data/permits');
				},
			}
		);
	};

	const triggerSubmit = () => {
		document
			.getElementById('permit-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Permits', 'Add Permit']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title='Add permit'
					subtitle='Fill in the details below to register a new import permit or exemption.'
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
							Save permit
						</Button>
					}
				/>
				<PermitForm onSubmit={handleSubmit} />
			</div>
		</>
	);
}
