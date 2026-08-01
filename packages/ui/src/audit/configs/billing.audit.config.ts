import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'Invoice created',
		tag: 'Created',
		dot: 'bg-emerald-500',
	},
	UPDATED: {
		title: 'Invoice updated',
		tag: 'Updated',
		dot: 'bg-muted-foreground/40',
	},
	DELETED: {
		title: 'Invoice deleted',
		tag: 'Deleted',
		dot: 'bg-red-500',
	},
	HANDLER_CLOSED: {
		title: 'Marked as closed by handler',
		tag: 'Handler',
		dot: 'bg-emerald-500',
	},
	ACCOUNTS_CLOSED: {
		title: 'Marked as closed by accounts',
		tag: 'Accounts',
		dot: 'bg-emerald-500',
	},
	REOPENED: {
		title: 'Invoice reopened',
		tag: 'Reopened',
		dot: 'bg-amber-500',
	},
};

const FIELD_LABEL: Record<string, string> = {
	purchaseOrder: 'Purchase order',
	invoiceNumber: 'Invoice number',
	invoiceDate: 'Invoice date',
	dueDate: 'Due date',
	currency: 'Currency',
	status: 'Status',
	finalPayableRo: 'Final payable (RO)',
	totalWithVatRo: 'Total with VAT (RO)',
	remark: 'Remark',
	payments: 'Payments',
};

const prettyField = (_activity: string, field: string) => {
	return FIELD_LABEL[field] ?? field;
};

export const billingAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
