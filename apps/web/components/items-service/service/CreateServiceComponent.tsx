'use client';

import { ItemTypeEnum } from '@repo/enums';
import { ItemServiceFormPage } from '../ItemServiceFormPage';

export function CreateServiceComponent() {
	return <ItemServiceFormPage variant={ItemTypeEnum.SERVICE} mode='create' />;
}
