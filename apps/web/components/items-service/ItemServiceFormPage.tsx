'use client';

import { ItemTypeEnum } from '@repo/enums';
import type { CreateItemInput, ItemType } from '@repo/types';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateItemMutation, useUpdateItemMutation } from '@/queries';
import { ItemServiceForm } from './item-service-form';

interface ItemServiceFormPageProps {
	variant: ItemTypeEnum;
	mode: 'create' | 'edit';
	item?: ItemType | null;
	isLoading?: boolean;
}

export function ItemServiceFormPage({
	variant,
	mode,
	item,
	isLoading,
}: ItemServiceFormPageProps) {
	const router = useRouter();
	const isItem = variant === ItemTypeEnum.ITEM;
	const isEditMode = mode === 'edit';
	const label = isItem ? 'item' : 'service';

	const createMutation = useCreateItemMutation();
	const updateMutation = useUpdateItemMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);
	const handleDirtyChange = useCallback(
		(dirty: boolean) => setIsDirty(dirty),
		[]
	);

	const handleSubmit = (data: CreateItemInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push(isItem ? '/master-data/items' : '/master-data/services');
		};

		if (mode === 'create') {
			createMutation.mutate({ data, type: variant }, { onSuccess: redirect });
		} else if (item) {
			updateMutation.mutate({ id: item.id, data }, { onSuccess: redirect });
		}
	};

	const triggerSubmit = () => {
		(
			document.getElementById('item-service-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = isItem ? 'Item Master' : 'Service Master';
	const actionLabel =
		mode === 'create'
			? `New ${isItem ? 'Item' : 'Service'}`
			: `Edit ${isItem ? 'Item' : 'Service'}`;

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', breadcrumbLabel, actionLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						isDirty={isDirty}
						title={mode === 'create' ? `Add new ${label}` : `Edit ${label}`}
						subtitle={
							mode === 'create'
								? `Fill in the details below to create a new ${label}.`
								: `Update the ${label} details below.`
						}
						actions={
							<LoadingButton
								onClick={triggerSubmit}
								isLoading={isSaving}
								disabled={(isEditMode && !isDirty) || isSaving}
								className='text-white'
							>
								{!isSaving && <Save className='size-4 mr-1.5' />}
								{isEditMode ? 'Save Changes' : 'Create'}
							</LoadingButton>
						}
					/>
				</div>
				<div className='p-6 space-y-6'>
					{isLoading ? (
						<div className='flex items-center justify-center py-20'>
							<GlobalLoading />
						</div>
					) : (
						<ItemServiceForm
							variant={variant}
							item={mode === 'edit' ? item : null}
							onSubmit={handleSubmit}
							onDirtyChange={handleDirtyChange}
						/>
					)}
				</div>
			</div>
		</>
	);
}
