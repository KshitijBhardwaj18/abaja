'use client';

import { useParams } from 'next/navigation';
import { useShipmentQuery } from '@/queries';
import { ShipmentFormPage } from './ShipmentFormPage';

export function UpdateShipmentComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: shipment, isLoading, isPending } = useShipmentQuery(id);

	return (
		<ShipmentFormPage
			mode='edit'
			shipment={shipment}
			isLoading={isLoading || isPending}
		/>
	);
}
