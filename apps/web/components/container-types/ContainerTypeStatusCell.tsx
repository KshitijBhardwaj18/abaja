'use client';

import type { ContainerTypeType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleContainerTypeActiveMutation } from '@/queries';

export function ContainerTypeStatusCell({
	containerType,
}: {
	containerType: ContainerTypeType;
}) {
	const mutation = useToggleContainerTypeActiveMutation();
	return (
		<StatusToggleCell
			id={containerType.id}
			isActive={containerType.isActive}
			mutation={mutation}
		/>
	);
}
