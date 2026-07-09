'use client';

import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleBoxLabelActiveMutation } from '@/queries';

export function BoxLabelStatusCell({
	id,
	isActive,
}: {
	id: string;
	isActive: boolean;
}) {
	const mutation = useToggleBoxLabelActiveMutation();
	return <StatusToggleCell id={id} isActive={isActive} mutation={mutation} />;
}
