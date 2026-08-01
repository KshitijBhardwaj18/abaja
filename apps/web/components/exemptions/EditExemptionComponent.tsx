'use client';

import type { ExemptionFormValues } from '@repo/types';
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
	useAllCategoriesQuery,
	useAllOrganisationsQuery,
	useDeleteExemptionAttachmentMutation,
	useExemptionByIdQuery,
	useUpdateExemptionMutation,
	useUploadExemptionAttachmentMutation,
} from '@/queries';
import { ExemptionForm } from './exemption-form';

interface EditExemptionComponentProps {
	id: string;
}

export function EditExemptionComponent({ id }: EditExemptionComponentProps) {
	const router = useRouter();
	const { data: exemption, isLoading } = useExemptionByIdQuery(id);
	const { isLoading: isOrgsLoading } = useAllOrganisationsQuery();
	const { isLoading: isCatsLoading } = useAllCategoriesQuery();
	const { mutate: updateExemption, isPending: isUpdating } =
		useUpdateExemptionMutation();
	const { mutateAsync: uploadAttachment } =
		useUploadExemptionAttachmentMutation();
	const { mutate: deleteAttachment } = useDeleteExemptionAttachmentMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: ExemptionFormValues) => {
		const { attachment, ...exemptionData } = data;
		updateExemption(
			{
				id,
				data: { ...exemptionData, isActive: exemptionData.isActive ?? true },
			},
			{
				onSuccess: async () => {
					if (attachment) {
						try {
							await uploadAttachment({ exemptionId: id, file: attachment });
						} catch {
							toast.error(
								'Exemption saved but attachment upload failed. Please try uploading again.'
							);
						}
					}
					allowNextNavigation();
					router.push('/master-data/exemptions');
				},
			}
		);
	};

	const triggerSubmit = () => {
		document
			.getElementById('exemption-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const defaultValues: Partial<ExemptionFormValues> | undefined = exemption
		? {
				organisationId: exemption.organisationId,
				category: exemption.category ?? '',
				hsCode: exemption.hsCode,
				exemptionNumber: exemption.exemptionNumber ?? '',
				expiryDate: exemption.expiryDate
					? new Date(exemption.expiryDate).toISOString().split('T')[0]
					: '',
				itemDescription: exemption.itemDescription,
				originalQty:
					exemption.originalQty != null ? Number(exemption.originalQty) : 0,
				originalUom: exemption.originalUom ?? 'KG',
				availableQty:
					exemption.availableQty != null ? Number(exemption.availableQty) : 0,
				availableUom: exemption.availableUom ?? 'KG',
				notes: exemption.notes ?? '',
				isActive: exemption.status !== 'INACTIVE',
			}
		: undefined;

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Exemptions', 'Edit Exemption']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title='Edit exemption'
					subtitle='Customs exemption (Form A) held per trader and HS code. Fields marked * are required.'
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
				{isLoading || isOrgsLoading || isCatsLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<ExemptionForm
						onSubmit={handleSubmit}
						defaultValues={defaultValues}
						onDirtyChange={setIsDirty}
						existingAttachments={exemption?.attachments ?? []}
						onDeleteAttachment={(attachmentId) =>
							deleteAttachment({
								exemptionId: id,
								attachmentIds: [attachmentId],
							})
						}
					/>
				)}
			</div>
		</>
	);
}
