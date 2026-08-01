import type { Item, ItemSite } from '@repo/db';
import { ItemStatusEnum, ItemTypeEnum } from '@repo/enums';
import { ItemSchema, UploadItemsSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type UploadItemsInput = z.infer<typeof UploadItemsSchema>;

export interface RawItemRow {
	Code?: string;
	Name?: string;
	'Category Code'?: string;
	UOM?: string;
	'HS Code'?: string;
	Description?: string;
	Status?: string;
	Sites?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedItemRow {
	code?: string;
	name: string;
	categoryCode: string;
	uom?: string;
	hsCode?: string;
	description?: string;
	isActive: boolean;
	siteCodes?: string[];
}

export interface ParsedItemsOutput {
	items: ParsedItemRow[];
}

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
