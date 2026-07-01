import type { AwardedStatusEnum } from '@repo/enums';
import type { RfqSupplierItemType } from './rfq.type';

// Quote Comparison types — independent of rfq.type.ts

export type QuoteComparisonSupplierItemType = Pick<
	RfqSupplierItemType,
	| 'rfqSupplierId'
	| 'rfqLineId'
	| 'unitPrice'
	| 'taxPct'
	| 'leadTimeDays'
	| 'paymentTerms'
>;

export type QuoteComparisonSupplierType = {
	id: string; // RfqSupplier.id
	supplierName: string;
	currency: string | null;
	leadTimeDays: number | null;
	quotedTotal: number | null;
	discountPct: number | null;
	qualifications: string[];
	remarks: string | null;
};

export type QuoteComparisonLineItemType = {
	id: string; // RfqLineItem.id
	itemName: string;
	quantity: number;
	uom: string;
	rewardedSupplierId: string | null;
	awardedStatus: AwardedStatusEnum | null;
	rejectionReason: string | null;
	supplierItems: QuoteComparisonSupplierItemType[];
};

export type QuoteComparisonType = {
	rfqId: string;
	rfqNumber: string;
	rfqDueDate: string | null;
	lineItems: QuoteComparisonLineItemType[];
	suppliers: QuoteComparisonSupplierType[];
};

export type AwardLineItemPayload = {
	rfqSupplierId: string | null;
};
