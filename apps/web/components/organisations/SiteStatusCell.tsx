'use client';

import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleSiteActiveMutation } from '@/queries';

export function SiteStatusCell({
	id,
	isActive,
}: {
	id: string;
	isActive: boolean;
}) {
	const mutation = useToggleSiteActiveMutation();
	return <StatusToggleCell id={id} isActive={isActive} mutation={mutation} />;
}
