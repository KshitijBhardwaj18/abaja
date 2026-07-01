'use client';

import { ItemTypeEnum } from '@repo/enums';
import { ItemsServiceComponent } from './ItemsServiceComponent';

export function ItemsComponent() {
	return <ItemsServiceComponent variant={ItemTypeEnum.ITEM} />;
}
