'use client';

import { ItemTypeEnum } from '@repo/enums';
import { useParams } from 'next/navigation';
import { useItemQuery } from '@/queries';
import { ItemServiceFormPage } from '../ItemServiceFormPage';

export function EditItemComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: item, isLoading } = useItemQuery(id);

	return (
		<ItemServiceFormPage
			variant={ItemTypeEnum.ITEM}
			mode='edit'
			item={item}
			isLoading={isLoading}
		/>
	);
}
