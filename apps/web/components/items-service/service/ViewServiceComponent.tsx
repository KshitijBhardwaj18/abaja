'use client';

import { ItemTypeEnum } from '@repo/enums';
import { useParams } from 'next/navigation';
import { useItemQuery } from '@/queries';
import { ItemServiceViewPage } from '../ItemServiceViewPage';

export function ViewServiceComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: item, isLoading } = useItemQuery(id);

	return (
		<ItemServiceViewPage
			variant={ItemTypeEnum.SERVICE}
			item={item}
			isLoading={isLoading}
		/>
	);
}
