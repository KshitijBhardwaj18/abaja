import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'Daily contract created',
		tag: 'Created',
		dot: 'bg-emerald-500',
	},
	UPDATED: {
		title: 'Daily contract updated',
		tag: 'Updated',
		dot: 'bg-muted-foreground/40',
	},
	DELETED: {
		title: 'Daily contract deleted',
		tag: 'Deleted',
		dot: 'bg-red-500',
	},
	ITEM_LOGGED: {
		title: 'Item logged',
		tag: 'Item Logged',
		dot: 'bg-blue-500',
	},
};

const FIELD_LABEL: Record<string, string> = {
	dcNumber: 'DC number',
	organisation: 'Organisation',
	category: 'Category',
	supplier: 'Supplier',
	contractAmount: 'Contract amount',
	poNumber: 'PO number',
	isoReference: 'ISO reference',
	issueDate: 'Issue date',
	duration: 'Duration',
	expiryDate: 'Expiry date',
	deliveryTerms: 'Delivery terms',
	paymentTerms: 'Payment terms',
	deliverTo: 'Deliver to',
	supplierContact: 'Supplier contact',
	notesSpecialTerms: 'Notes / special terms',
	termsAndConditions: 'Terms & conditions',
	item: 'Item',
	quantity: 'Quantity',
	totalPrice: 'Total price',
};

const prettyField = (_activity: string, field: string) => {
	return FIELD_LABEL[field] ?? field;
};

export const dailyContractAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
