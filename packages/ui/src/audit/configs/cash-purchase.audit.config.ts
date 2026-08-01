import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'Cash purchase created',
		tag: 'Created',
		dot: 'bg-emerald-500',
	},
	UPDATED: {
		title: 'Cash purchase updated',
		tag: 'Updated',
		dot: 'bg-muted-foreground/40',
	},
	DELETED: {
		title: 'Cash purchase deleted',
		tag: 'Deleted',
		dot: 'bg-red-500',
	},
};

const FIELD_LABEL: Record<string, string> = {
	cpNumber: 'CP number',
	requisition: 'Linked requisition',
	organisation: 'Organisation',
	site: 'Site',
	category: 'Category',
	supplier: 'Supplier',
	handler: 'Handler',
	logOnBehalfOf: 'Logged on behalf of',
	purchaseDate: 'Purchase date',
	totalAmount: 'Total amount',
	receiptNumber: 'Receipt number',
	receipt: 'Receipt',
	notes: 'Notes',
	items: 'Items',
};

const prettyField = (_activity: string, field: string) => {
	return FIELD_LABEL[field] ?? field;
};

export const cashPurchaseAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
