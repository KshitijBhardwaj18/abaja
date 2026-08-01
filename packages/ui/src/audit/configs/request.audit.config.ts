import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'New request created',
		tag: 'Request',
		dot: 'bg-emerald-500',
	},
	UPDATED: {
		title: 'Request updated',
		tag: 'Request',
		dot: 'bg-muted-foreground/40',
	},
	LINES_ADDED: {
		title: 'Line items added',
		tag: 'Lines',
		dot: 'bg-emerald-500',
	},
	LINES_UPDATED: {
		title: 'Line items updated',
		tag: 'Lines',
		dot: 'bg-muted-foreground/40',
	},
	LINES_DELETED: {
		title: 'Line items removed',
		tag: 'Lines',
		dot: 'bg-red-500',
	},
	SUBMITTED: {
		title: 'Submitted for approval',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	APPROVED: {
		title: 'Request approved',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	REJECTED: {
		title: 'Request rejected',
		tag: 'Workflow',
		dot: 'bg-red-500',
	},
	NEEDS_REVISION: {
		title: 'Returned for revision',
		tag: 'Workflow',
		dot: 'bg-amber-500',
	},
	RESUBMITTED: {
		title: 'Resubmitted',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	WITHDRAWN: {
		title: 'Request withdrawn',
		tag: 'Workflow',
		dot: 'bg-red-500',
	},
	DUPLICATED: {
		title: 'Request duplicated',
		tag: 'Request',
		dot: 'bg-muted-foreground/40',
	},
	CANCELLED: {
		title: 'Request cancelled',
		tag: 'Workflow',
		dot: 'bg-red-500',
	},
	FM_APPROVED: {
		title: 'Factory Manager approved',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	PH_APPROVED: {
		title: 'Purchase Head approved & routed',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	COMMENT_ADDED: {
		title: 'Comment added',
		tag: 'Revision',
		dot: 'bg-muted-foreground/40',
	},
	ETA_UPDATED: {
		title: 'ETA date updated',
		tag: 'Lines',
		dot: 'bg-muted-foreground/40',
	},
	HANDLERS_REASSIGNED: {
		title: 'Handlers reassigned',
		tag: 'Request',
		dot: 'bg-muted-foreground/40',
	},
	LINE_ITEM_APPROVED: {
		title: 'Line item approved',
		tag: 'Lines',
		dot: 'bg-emerald-500',
	},
	LINE_ITEM_RETURNED: {
		title: 'Line item returned',
		tag: 'Lines',
		dot: 'bg-amber-500',
	},
	LINE_ITEM_CANCELLED: {
		title: 'Line item cancelled',
		tag: 'Lines',
		dot: 'bg-red-500',
	},

	// ── RFQ ──────────────────────────────────────────────────────────
	RFQ_CREATED: {
		title: 'RFQ created',
		tag: 'RFQ',
		dot: 'bg-emerald-500',
	},
	RFQ_DUE_DATE_UPDATED: {
		title: 'RFQ due date updated',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	RFQ_SENT_TO_SUPPLIERS: {
		title: 'RFQ sent to suppliers',
		tag: 'RFQ',
		dot: 'bg-emerald-500',
	},
	RFQ_SUPPLIER_ADDED: {
		title: 'Supplier added to RFQ',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	QUOTE_SUBMITTED: {
		title: 'Quote submitted',
		tag: 'RFQ',
		dot: 'bg-emerald-500',
	},
	QUOTE_UPDATED: {
		title: 'Quote updated',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	RFQ_REMINDER_SENT: {
		title: 'Reminder sent',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	ADDED_COST_CREATED: {
		title: 'Added cost created',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	ADDED_COST_RENAMED: {
		title: 'Added cost renamed',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	ADDED_COST_DELETED: {
		title: 'Added cost deleted',
		tag: 'RFQ',
		dot: 'bg-red-500',
	},

	// ── Quote comparison ────────────────────────────────────────────────
	LINE_ITEM_AWARDED: {
		title: 'Line item awarded',
		tag: 'Quote Comparison',
		dot: 'bg-emerald-500',
	},
	LINE_ITEM_UNAWARDED: {
		title: 'Line item unawarded',
		tag: 'Quote Comparison',
		dot: 'bg-amber-500',
	},

	// ── Purchase order ───────────────────────────────────────────────────
	PO_CREATED: {
		title: 'PO created',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_UPDATED: {
		title: 'PO updated',
		tag: 'PO',
		dot: 'bg-muted-foreground/40',
	},
	PO_SUBMITTED_TO_PH: {
		title: 'Submitted for sign-off',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_RESUBMITTED: {
		title: 'PO resubmitted',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_SIGNED: {
		title: 'PO signed',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_RETURNED: {
		title: 'PO returned',
		tag: 'PO',
		dot: 'bg-amber-500',
	},
	PO_SENT_TO_SUPPLIER: {
		title: 'PO sent to supplier',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_CANCELLED: {
		title: 'PO cancelled',
		tag: 'PO',
		dot: 'bg-red-500',
	},
	GRN_CREATED: {
		title: 'GRN recorded',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
};

const HEADER_FIELD_LABEL: Record<string, string> = {
	lineType: 'Request type',
	departmentId: 'Department',
	organisationId: 'Organisation',
	remarks: 'Remarks',
	status: 'Status',
	purchaseType: 'Purchase type',
	duplicatedFrom: 'Duplicated from',
	factoryManagerDecision: 'FM decision',
	purchaseHeadDecision: 'PH decision',
	purchaseHeadComments: 'PH comments',
	procurementHandler: 'Procurement handler',
	returnFrom: 'Returned by',
	reason: 'Reason',
	comment: 'Comment',
	etaDate: 'ETA date',
	item: 'Item',
	poNumber: 'PO number',
	rfqNumber: 'RFQ number',
	rfqDueDate: 'RFQ due date',
	suppliers: 'Suppliers',
	rewardedSupplier: 'Awarded supplier',
	label: 'Label',
	grnNumber: 'GRN number',
};

const LINE_FIELD_LABEL: Record<string, string> = {
	itemId: 'Item',
	itemName: 'Item name',
	itemDescription: 'Description',
	itemCode: 'Item code',
	itemHSCode: 'HS code',
	needByDate: 'Need-by date',
	quantity: 'Quantity',
	uom: 'UOM',
	availableStock: 'Available stock',
	remarks: 'Remarks',
	siteId: 'Site',
	categoryId: 'Category',
	handler: 'Handler',
	unitPrice: 'Unit price',
};

const prettyField = (_activity: string, field: string) => {
	// Header fields
	if (HEADER_FIELD_LABEL[field]) {
		return HEADER_FIELD_LABEL[field];
	}

	// lines.deleted - bulk removal
	if (field === 'lines.deleted') {
		return 'Lines removed';
	}

	// line.added - new line created
	if (field === 'line.added') {
		return 'Line added';
	}

	// line.<lineId>.<field> - per-line field change
	if (field.startsWith('line.')) {
		const parts = field.split('.');
		if (parts.length === 3 && parts[2]) {
			return `Line · ${LINE_FIELD_LABEL[parts[2]] ?? parts[2]}`;
		}
	}

	// lines (summary on create)
	if (field === 'lines') {
		return 'Line items';
	}

	return field;
};

export const requestAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
