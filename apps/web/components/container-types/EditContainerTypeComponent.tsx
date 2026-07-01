'use client';

import { useParams } from 'next/navigation';
import { useContainerTypeQuery } from '@/queries';
import { ContainerTypeFormPage } from './form/ContainerTypeFormPage';

export function EditContainerTypeComponent() {
	const params = useParams();
	const id = params.id as string;
	const { data, isLoading } = useContainerTypeQuery(id);

	return (
		<ContainerTypeFormPage
			mode='edit'
			containerType={data}
			isLoading={isLoading}
		/>
	);
}
