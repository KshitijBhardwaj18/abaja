'use client';

import type { CartonFormValues } from '@repo/types';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCartonByIdQuery, useUpdateCartonMutation } from '@/queries';
import { CartonForm } from './carton-form';

interface EditCartonComponentProps {
	id: string;
}

export function EditCartonComponent({ id }: EditCartonComponentProps) {
	const router = useRouter();
	const { data: carton, isLoading } = useCartonByIdQuery(id);
	const { mutate: updateCarton, isPending: isUpdating } =
		useUpdateCartonMutation();
	const [isDirty, setIsDirty] = useState(false);

	const handleSubmit = (data: CartonFormValues) => {
		updateCarton(
			{ id, data: { ...data, isActive: data.isActive ?? true } },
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

	const defaultValues: Partial<CartonFormValues> | undefined = carton
		? {
				code: carton.code,
				name: carton.name ?? '',
				organisationId: carton.organisationId,
				categoryId: carton.categoryId ?? '',
				description: carton.description ?? '',
				boxType: carton.boxType ?? '',
				topLiner: carton.topLiner ?? '',
				fluteType: carton.fluteType ?? '',
				plyCount: carton.plyCount ?? undefined,
				printFinish: carton.printFinish ?? '',
				gsm: carton.gsm ?? undefined,
				lengthMm: carton.lengthMm ?? undefined,
				widthMm: carton.widthMm ?? undefined,
				heightMm: carton.heightMm ?? undefined,
				uom: carton.uom ?? '',
				isActive: carton.isActive,
			}
		: undefined;

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Carton', 'Edit Carton']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title='Edit carton'
					subtitle={
						carton
							? `Update the details below - ${carton.code}${carton.name ? ` · ${carton.name}` : ''}`
							: 'Update the carton details below.'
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
					<CartonForm
						onSubmit={handleSubmit}
						defaultValues={defaultValues}
						onDirtyChange={setIsDirty}
					/>
				)}
			</div>
		</>
	);
}
