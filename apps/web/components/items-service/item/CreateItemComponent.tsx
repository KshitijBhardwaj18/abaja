'use client';

import { ItemTypeEnum } from '@repo/enums';
import { ItemServiceFormPage } from '../ItemServiceFormPage';

export function CreateItemComponent() {
	return <ItemServiceFormPage variant={ItemTypeEnum.ITEM} mode='create' />;
}
