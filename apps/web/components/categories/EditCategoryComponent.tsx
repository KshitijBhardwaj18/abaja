'use client';

import { useParams } from 'next/navigation';
import { useCategoryQuery } from '@/queries';
import { CategoryFormPage } from './form/CategoryFormPage';

export function EditCategoryComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: category, isLoading } = useCategoryQuery(id);

	return (
		<CategoryFormPage mode='edit' category={category} isLoading={isLoading} />
	);
}
