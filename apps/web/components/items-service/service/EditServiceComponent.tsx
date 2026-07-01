'use client';

import { ItemTypeEnum } from '@repo/enums';
import { useParams } from 'next/navigation';
import { useItemQuery } from '@/queries';
import { ItemServiceFormPage } from '../ItemServiceFormPage';

export function EditServiceComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: item, isLoading } = useItemQuery(id);

	return (
		<ItemServiceFormPage
			variant={ItemTypeEnum.SERVICE}
			mode='edit'
			item={item}
			isLoading={isLoading}
		/>
	);
}
