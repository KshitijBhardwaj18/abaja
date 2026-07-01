'use client';

import { useParams } from 'next/navigation';
import { useAirlineQuery } from '@/queries';
import { AirlineFormPage } from './form/AirlineFormPage';

export function EditAirlineComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: airline, isLoading } = useAirlineQuery(id);

	return (
		<AirlineFormPage mode='edit' airline={airline} isLoading={isLoading} />
	);
}
