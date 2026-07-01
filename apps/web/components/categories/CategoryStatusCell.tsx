'use client';

import type { CategoryType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleCategoryActiveMutation } from '@/queries';

export function CategoryStatusCell({ category }: { category: CategoryType }) {
	const mutation = useToggleCategoryActiveMutation();
	return (
		<StatusToggleCell
			id={category.id}
			isActive={category.isActive}
			mutation={mutation}
		/>
	);
}
