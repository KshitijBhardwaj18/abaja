'use client';

import { useParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useOrganisationQuery } from '@/queries';
import { OrganisationDetails } from './OrganisationDetails';

export function OrganisationViewPage() {
	const { id } = useParams<{ id: string }>();
	const { data: org, isLoading } = useOrganisationQuery(id);

	return (
		<>
			<PageHeader
				breadcrumbs={[
					'Master Data',
					'Organisations & Sites',
					'View Organisation',
				]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title={org?.name ?? 'View Organisation'}
					subtitle={org?.code ?? ''}
				/>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : org ? (
					<OrganisationDetails org={org} />
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Organisation not found.
					</div>
				)}
			</div>
		</>
	);
}
