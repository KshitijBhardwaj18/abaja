'use client';

import { ItemTypeEnum } from '@repo/enums';
import { ItemsServiceComponent } from '@/components/items-service/ItemsServiceComponent';

export function ServicesComponent() {
	return <ItemsServiceComponent variant={ItemTypeEnum.SERVICE} />;
}
