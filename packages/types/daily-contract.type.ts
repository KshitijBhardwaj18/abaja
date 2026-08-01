import type {
	Category,
	DailyContract,
	DailyContractItem,
	DailyContractItemVehicle,
	Item,
	Organisation,
	Supplier,
} from '@repo/db';
import type {
	DailyContractSchema,
	LogDailyContractItemSchema,
} from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type DailyContractItemVehicleType = DailyContractItemVehicle;

export type DailyContractItemType = DailyContractItem & {
	item: Pick<Item, 'id' | 'name' | 'code' | 'hsCode'>;
	vehicles: DailyContractItemVehicleType[];
};

export type DailyContractType = DailyContract & {
	organisation: Pick<Organisation, 'id' | 'name'>;
	category: Pick<Category, 'id' | 'name'>;
	supplier: Pick<Supplier, 'id' | 'name'> | null;
	items: DailyContractItemType[];
};

export type DailyContractSummary = {
	id: string;
	dcNumber: string;
	contractAmount: unknown;
	poNumber: string | null;
	isoReference: string | null;
	issueDate: string | Date;
	expiryDate: string | Date;
	duration: string;
	deliveryTerms: string | null;
	paymentTerms: string | null;
	deliverTo: string | null;
	supplierContact: string | null;
	organisation: Pick<Organisation, 'id' | 'name'>;
	category: Pick<Category, 'id' | 'name'>;
	supplier: Pick<Supplier, 'id' | 'name'> | null;
	loggedSoFar: number;
	remaining: number;
};

export type DailyContractListItem = DailyContract & {
	organisation: Pick<Organisation, 'id' | 'name'>;
	supplier: Pick<Supplier, 'id' | 'name'> | null;
};

export type DailyContractQueryParams = PaginatedRequestType & {
	ids?: string[];
	search?: string;
	supplierId?: string[];
	dateFrom?: string;
	dateTo?: string;
};

export type CreateDailyContractInput = z.infer<typeof DailyContractSchema>;
export type UpdateDailyContractInput = Partial<CreateDailyContractInput>;
export type LogDailyContractItemInput = z.infer<
	typeof LogDailyContractItemSchema
>;
