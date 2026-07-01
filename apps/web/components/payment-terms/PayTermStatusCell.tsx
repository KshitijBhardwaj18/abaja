'use client';

import type { PayTermType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useTogglePayTermActiveMutation } from '@/queries';

export function PayTermStatusCell({ payTerm }: { payTerm: PayTermType }) {
	const mutation = useTogglePayTermActiveMutation();
	return (
		<StatusToggleCell
			id={payTerm.id}
			isActive={payTerm.isActive}
			mutation={mutation}
		/>
	);
}
