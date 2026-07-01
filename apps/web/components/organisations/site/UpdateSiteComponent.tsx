'use client';

import { useParams } from 'next/navigation';
import { useSiteQuery } from '@/queries';
import { SiteFormPage } from './SiteFormPage';

export function UpdateSiteComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: site, isLoading } = useSiteQuery(id);

	return <SiteFormPage mode='edit' site={site} isLoading={isLoading} />;
}
