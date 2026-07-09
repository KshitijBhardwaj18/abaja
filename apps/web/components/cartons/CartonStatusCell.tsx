'use client';

import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleCartonActiveMutation } from '@/queries';

export function CartonStatusCell({
	id,
	isActive,
}: {
	id: string;
	isActive: boolean;
}) {
	const mutation = useToggleCartonActiveMutation();
	return <StatusToggleCell id={id} isActive={isActive} mutation={mutation} />;
}
