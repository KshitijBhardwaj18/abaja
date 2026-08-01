import type {
	CashPurchase,
	CashPurchaseItem,
	Category,
	Item,
	Organisation,
	OrganisationSite,
	Requisition,
	Supplier,
	User,
} from '@repo/db';
import type { CashPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type CashPurchaseType = CashPurchase & {
	requisition: Pick<Requisition, 'id' | 'requisitionNumber'>;
	organisation: Pick<Organisation, 'id' | 'name'>;
	site: Pick<OrganisationSite, 'id' | 'name'> | null;
	category: Pick<Category, 'id' | 'name'>;
	supplier: Pick<Supplier, 'id' | 'name'> | null;
	handler: Pick<User, 'id' | 'name'> | null;
	logOnBehalfOf: Pick<User, 'id' | 'name'> | null;
	items: CashPurchaseItemType[];
};

export type CashPurchaseItemType = CashPurchaseItem & {
	item: Pick<Item, 'id' | 'name' | 'code'>;
};

export type CashPurchaseListItem = CashPurchase & {
	requisition: Pick<Requisition, 'id' | 'requisitionNumber'>;
	organisation: Pick<Organisation, 'id' | 'name'>;
	supplier: Pick<Supplier, 'id' | 'name'> | null;
	handler: Pick<User, 'id' | 'name'> | null;
	items: Array<{
		item: Pick<Item, 'id' | 'name'>;
	}>;
};

export type CashPurchaseQueryParams = PaginatedRequestType & {
	ids?: string[];
	search?: string;
	organisationId?: string[];
	handlerId?: string[];
};

export type CreateCashPurchaseInput = z.infer<typeof CashPurchaseSchema>;
export type UpdateCashPurchaseInput = Partial<CreateCashPurchaseInput>;
