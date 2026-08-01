import type { AwardedStatusEnum } from '@repo/enums';
import type { AddedCostLabelType, RfqSupplierItemType } from './rfq.type';

export type { AddedCostLabelType };

// Quote Comparison types — independent of rfq.type.ts

export type QuoteComparisonSupplierItemType = Pick<
	RfqSupplierItemType,
	| 'rfqSupplierId'
	| 'rfqLineId'
	| 'unitPrice'
	| 'taxPct'
	| 'leadTimeDays'
	| 'paymentTerms'
	| 'addedCostAmounts'
>;

export type QuoteComparisonSupplierType = {
	id: string; // RfqSupplier.id
	supplierName: string;
	currency: string | null;
	leadTimeDays: number | null;
	quotedTotal: number | null;
	discountPct: number | null;
	rateToOmanRial: number | null;
	qualifications: string[];
	remarks: string | null;
};

export type QuoteComparisonLineItemType = {
	id: string; // RfqLineItem.id
	itemName: string;
	quantity: number;
	uom: string;
	isCancelled: boolean;
	isPoLocked: boolean;
	rewardedSupplierId: string | null;
	awardedStatus: AwardedStatusEnum | null;
	rejectionReason: string | null;
	addedCosts: AddedCostLabelType[];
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
