'use client';

import { useParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSiteQuery } from '@/queries';
import { SiteDetails } from './SiteDetails';

export function SiteViewPage() {
	const { id } = useParams<{ id: string }>();
	const { data: site, isLoading } = useSiteQuery(id);

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Organisations & Sites', 'View Site']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title={site?.name ?? 'View Site'}
					subtitle={site?.code ?? ''}
				/>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : site ? (
					<SiteDetails site={site} />
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Site not found.
					</div>
				)}
			</div>
		</>
	);
}
