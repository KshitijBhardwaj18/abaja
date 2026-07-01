'use client';

import type { ItemType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleItemActiveMutation } from '@/queries';

export function ItemActiveStatusCell({ item }: { item: ItemType }) {
	const mutation = useToggleItemActiveMutation();
	return (
		<StatusToggleCell
			id={item.id}
			isActive={item.isActive}
			mutation={mutation}
		/>
	);
}
