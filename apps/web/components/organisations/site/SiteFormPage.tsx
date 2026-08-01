'use client';

import type { CreateSiteInput, SiteType, UpdateSiteInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import { useCreateSiteMutation, useUpdateSiteMutation } from '@/queries';
import { SiteForm } from './SiteForm';

interface SiteFormPageProps {
	mode: 'create' | 'edit';
	site?: SiteType | null;
	isLoading?: boolean;
}

export function SiteFormPage({ mode, site, isLoading }: SiteFormPageProps) {
	const router = useRouter();
	const createMutation = useCreateSiteMutation();
	const updateMutation = useUpdateSiteMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);
	const handleDirtyChange = useCallback(
		(dirty: boolean) => setIsDirty(dirty),
		[]
	);

	const handleSubmit = (data: CreateSiteInput | UpdateSiteInput) => {
		if (mode === 'create') {
			createMutation.mutate(data as CreateSiteInput, {
				onSuccess: () => {
					allowNextNavigation();
					router.push('/master-data/organisations?tab=sites');
				},
			});
		} else if (site) {
			updateMutation.mutate(
				{ id: site.id, data: data as UpdateSiteInput },
				{
					onSuccess: () => {
						allowNextNavigation();
						router.push('/master-data/organisations?tab=sites');
					},
				}
			);
		}
	};

	const triggerSubmit = () => {
		document
			.getElementById('site-form')
			?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
	};

	const actionLabel = mode === 'create' ? 'New Site' : 'Edit Site';

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Organisations', actionLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add new site' : 'Edit site'}
					subtitle={
						mode === 'create'
							? 'Fill in the details below to create a new site'
							: 'Update the site details below'
					}
					actions={
						<Button
							onClick={triggerSubmit}
							disabled={isSaving || (mode === 'edit' && !isDirty)}
							className='text-white'
						>
							{isSaving ? (
								<Loader2 className='size-4 mr-1.5 animate-spin' />
							) : (
								<Save className='size-4 mr-1.5' />
							)}
							Save Changes
						</Button>
					}
				/>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<SiteForm
						mode={mode}
						site={mode === 'edit' ? site : null}
						onSubmit={handleSubmit}
						onDirtyChange={handleDirtyChange}
					/>
				)}
			</div>
		</>
	);
}
