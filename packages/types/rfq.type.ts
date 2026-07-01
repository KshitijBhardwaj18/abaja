import type {
	Rfq,
	RfqLineItem,
	RfqSupplier,
	RfqSupplierItem,
	RfqSupplierStatus,
} from '@repo/db';

export type { RfqSupplierStatus };

export type RfqSupplierItemType = Omit<
	RfqSupplierItem,
	'unitPrice' | 'taxPct'
> & {
	unitPrice: number | null;
	taxPct: number | null;
};

export type RfqSupplierType = Omit<
	RfqSupplier,
	'quotedTotal' | 'discountPct' | 'qualifications' | 'rfqSupplierItems'
> & {
	quotedTotal: number | null;
	discountPct: number | null;
	qualifications: string[];
	supplier: { id: string; name: string; email: string };
	rfqSupplierItems: RfqSupplierItemType[];
};

export type RfqLineItemType = RfqLineItem & {
	item: {
		id: string;
		itemName: string;
		quantity: number;
		uom: string;
		needByDate: string;
		category?: { id: string; name: string } | null;
		site?: { id: string; name: string } | null;
	};
	rfqSupplierItems: RfqSupplierItemType[];
};

export type RfqType = Rfq & {
	lineItems: RfqLineItemType[];
	rfqSuppliers: RfqSupplierType[];
	contactPerson?: { id: string; name: string; email: string } | null;
};

export type EligibleSupplierType = {
	id: string;
	name: string;
	email: string;
	code: string;
	categories: { categoryId: string; category: { id: string; name: string } }[];
};

export type CreateRfqPayload = {
	requisitionId: string;
	rfqDueDate: string;
};

export type SupplierLineAssignment = {
	lineItemId: string;
	supplierId: string;
};

export type SendRfqPayload = {
	assignments: SupplierLineAssignment[];
};

export type { LogQuoteFormValues, LogQuotePayload } from '@repo/schemas';
