'use client';

import { useParams } from 'next/navigation';
import { useOrganisationQuery } from '@/queries';
import { OrganisationFormPage } from './OrganisationFormPage';

export function UpdateOrganisationComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: organisation, isLoading } = useOrganisationQuery(id);

	return (
		<OrganisationFormPage
			mode='edit'
			organisation={organisation}
			isLoading={isLoading}
		/>
	);
}
