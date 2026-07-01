'use client';

import { useParams } from 'next/navigation';
import { useUomQuery } from '@/queries';
import { UomFormPage } from './form/UomFormPage';

export function EditUomComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: uom, isLoading } = useUomQuery(id);

	return <UomFormPage mode='edit' uom={uom} isLoading={isLoading} />;
}
