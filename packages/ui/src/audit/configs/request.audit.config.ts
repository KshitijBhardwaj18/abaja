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
};

const prettyField = (_activity: string, field: string) => {
	// Header fields
	if (HEADER_FIELD_LABEL[field]) {
		return HEADER_FIELD_LABEL[field];
	}

	// lines.deleted — bulk removal
	if (field === 'lines.deleted') {
		return 'Lines removed';
	}

	// line.added — new line created
	if (field === 'line.added') {
		return 'Line added';
	}

	// line.<lineId>.<field> — per-line field change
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
