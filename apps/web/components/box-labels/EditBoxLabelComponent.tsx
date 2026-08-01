'use client';

import type { BoxLabelFormValues } from '@repo/types';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useBoxLabelByIdQuery, useUpdateBoxLabelMutation } from '@/queries';
import { BoxLabelForm } from './box-label-form';

interface EditBoxLabelComponentProps {
	id: string;
}

export function EditBoxLabelComponent({ id }: EditBoxLabelComponentProps) {
	const router = useRouter();
	const { data: boxLabel, isLoading } = useBoxLabelByIdQuery(id);
	const { mutate: updateBoxLabel, isPending: isUpdating } =
		useUpdateBoxLabelMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: BoxLabelFormValues) => {
		updateBoxLabel(
			{ id, data: { ...data, isActive: data.isActive ?? true } },
			{
				onSuccess: () => {
					toast.success('Box/Label updated successfully');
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

	const defaultValues: Partial<BoxLabelFormValues> | undefined = boxLabel
		? {
				code: boxLabel.code,
				refNumber: boxLabel.refNumber,
				description: boxLabel.description,
				sizeL: boxLabel.sizeL ?? undefined,
				sizeB: boxLabel.sizeB ?? undefined,
				sizeH: boxLabel.sizeH ?? undefined,
				colour: boxLabel.colour ?? '',
				board: boxLabel.board ?? '',
				isActive: boxLabel.isActive,
			}
		: undefined;

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Box / Labels', 'Edit Box/Label']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title='Edit Box/Label'
					subtitle={
						boxLabel
							? `Update the details below - ${boxLabel.code} · ${boxLabel.refNumber}`
							: 'Update the box/label details below.'
					}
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
					<BoxLabelForm
						onSubmit={handleSubmit}
						defaultValues={defaultValues}
						onDirtyChange={setIsDirty}
					/>
				)}
			</div>
		</>
	);
}
