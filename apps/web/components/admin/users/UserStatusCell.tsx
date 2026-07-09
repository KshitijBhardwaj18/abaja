'use client';

import type { UserType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleUserStatusMutation } from '@/queries';

export function UserStatusCell({ user }: { user: UserType }) {
	const mutation = useToggleUserStatusMutation();
	return (
		<StatusToggleCell
			id={user.id}
			isActive={user.status === 'ACTIVE'}
			mutation={mutation}
		/>
	);
}
