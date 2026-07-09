'use client';

import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import { useShipmentQuery } from '@/queries';
import { ShipmentRequestForm } from './ShipmentRequestForm';
import { ShipmentRequestView } from './ShipmentRequestView';

interface ShipmentRequestTabProps {
	shipmentId: string;
}

function ShipmentRequestTab({ shipmentId }: ShipmentRequestTabProps) {
	const { data: shipment, isLoading } = useShipmentQuery(shipmentId);
	const [isEditing, setIsEditing] = useState(false);

	if (isLoading || !shipment) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	if (isEditing) {
		return (
			<ShipmentRequestForm
				shipment={shipment}
				onDone={() => setIsEditing(false)}
			/>
		);
	}

	return (
		<ShipmentRequestView
			shipment={shipment}
			onEdit={() => setIsEditing(true)}
		/>
	);
}

export { ShipmentRequestTab };
