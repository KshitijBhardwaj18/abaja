'use client';

import type { PermitFormValues } from '@repo/types';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useDeletePermitAttachmentMutation,
	usePermitByIdQuery,
	useUpdatePermitMutation,
	useUploadPermitAttachmentMutation,
} from '@/queries';
import { PermitForm } from './permit-form';

interface EditPermitComponentProps {
	id: string;
}

export function EditPermitComponent({ id }: EditPermitComponentProps) {
	const router = useRouter();
	const { data: permit, isLoading } = usePermitByIdQuery(id);
	const { mutate: updatePermit, isPending: isUpdating } =
		useUpdatePermitMutation();
	const { mutateAsync: uploadAttachment } = useUploadPermitAttachmentMutation();
	const { mutate: deleteAttachment } = useDeletePermitAttachmentMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: PermitFormValues) => {
		const { attachment, ...permitData } = data;
		updatePermit(
			{ id, data: { ...permitData, isActive: permitData.isActive ?? true } },
			{
				onSuccess: async () => {
					if (attachment) {
						try {
							await uploadAttachment({ permitId: id, file: attachment });
						} catch {
							toast.error(
								'Permit saved but attachment upload failed. Please try uploading again.'
							);
						}
					}
					allowNextNavigation();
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

	const defaultValues: Partial<PermitFormValues> | undefined = permit
		? {
				organisationId: permit.organisationId,
				hsCode: permit.hsCode,
				permitNumber: permit.permitNumber ?? '',
				expiryDate: permit.expiryDate
					? new Date(permit.expiryDate).toISOString().split('T')[0]
					: '',
				itemDescription: permit.itemDescription,
				tradeName: permit.tradeName ?? '',
				manufacturer: permit.manufacturer ?? '',
				originalQty:
					permit.originalQty != null ? Number(permit.originalQty) : 0,
				originalUom: permit.originalUom ?? 'KG',
				availableQty:
					permit.availableQty != null ? Number(permit.availableQty) : 0,
				availableUom: permit.availableUom ?? 'KG',
				notes: permit.notes ?? '',
				isActive: permit.status !== 'INACTIVE',
			}
		: undefined;

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Permits', 'Edit Permit']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title='Edit permit'
					subtitle='Import permit / duty exemption held per importer and HS code.'
					actions={
						<LoadingButton
							onClick={triggerSubmit}
							isLoading={isUpdating}
							disabled={!isDirty || isUpdating}
							className='text-white'
						>
							{!isUpdating && <Save className='size-4 mr-1.5' />}
							Save Changes
						</LoadingButton>
					}
				/>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<PermitForm
						onSubmit={handleSubmit}
						defaultValues={defaultValues}
						onDirtyChange={setIsDirty}
						existingAttachments={permit?.attachments ?? []}
						onDeleteAttachment={(attachmentId) =>
							deleteAttachment({ permitId: id, attachmentIds: [attachmentId] })
						}
					/>
				)}
			</div>
		</>
	);
}
