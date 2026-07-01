'use client';

import { useParams } from 'next/navigation';
import { usePortAndAirportQuery } from '@/queries';
import { PortAndAirportFormPage } from './form/PortAndAirportFormPage';

export function EditPortsAndAirportsComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: item, isLoading } = usePortAndAirportQuery(id);

	return (
		<PortAndAirportFormPage mode='edit' item={item} isLoading={isLoading} />
	);
}
