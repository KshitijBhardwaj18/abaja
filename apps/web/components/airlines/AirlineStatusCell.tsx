'use client';

import type { AirlineType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleAirlineActiveMutation } from '@/queries';

export function AirlineStatusCell({ airline }: { airline: AirlineType }) {
	const mutation = useToggleAirlineActiveMutation();
	return (
		<StatusToggleCell
			id={airline.id}
			isActive={airline.isActive}
			mutation={mutation}
		/>
	);
}
