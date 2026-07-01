'use client';

import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleOrgActiveMutation } from '@/queries';

export function OrgStatusCell({
	id,
	isActive,
}: {
	id: string;
	isActive: boolean;
}) {
	const mutation = useToggleOrgActiveMutation();
	return <StatusToggleCell id={id} isActive={isActive} mutation={mutation} />;
}
