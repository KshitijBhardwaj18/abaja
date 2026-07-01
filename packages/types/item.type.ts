import type { Item, ItemSite } from '@repo/db';
import { ItemStatusEnum, ItemTypeEnum } from '@repo/enums';
import { ItemSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type ItemType = Item & {
	category: { id: string; name: string; code: string };
	itemSites: (ItemSite & {
		site: { id: string; name: string };
	})[];
	requestedBy?: { id: string; name: string } | null;
	actionedBy?: { id: string; name: string } | null;
};

export type CreateItemInput = z.infer<typeof ItemSchema>;

export type ItemsQueryParams = PaginatedRequestType & {
	ids?: string[];
	search?: string;
	type?: ItemTypeEnum;
	categoryId?: string;
	status?: ItemStatusEnum;
};

export type ItemStats = {
	total: number;
	approved: number;
	pending: number;
	rejected: number;
};
