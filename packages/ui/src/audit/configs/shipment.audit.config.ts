import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'Freight request created',
		tag: 'Shipment',
		dot: 'bg-emerald-500',
	},
	UPDATED: {
		title: 'Freight request updated',
		tag: 'Shipment',
		dot: 'bg-muted-foreground/40',
	},
	SUBMITTED: {
		title: 'RFQ sent to suppliers',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	QUOTE_RECEIVED: {
		title: 'Quote received',
		tag: 'Sourcing',
		dot: 'bg-blue-500',
	},
	AWARDED: {
		title: 'Supplier awarded',
		tag: 'Workflow',
		dot: 'bg-emerald-500',
	},
	PO_CREATED: {
		title: 'Freight PO created',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	CANCELLED: {
		title: 'Freight request cancelled',
		tag: 'Workflow',
		dot: 'bg-red-500',
	},
};

const HEADER_FIELD_LABEL: Record<string, string> = {
	modeOfTransport: 'Mode of transport',
	commodity: 'Commodity',
	pol: 'Port of loading',
	pod: 'Port of discharge',
	originCity: 'Origin city',
	destinationCity: 'Destination city',
	cargoReadyDate: 'Cargo ready date',
	needByDate: 'Need-by date',
	quoteDeadline: 'Quote deadline',
	status: 'Status',
	awardedSupplierId: 'Awarded supplier',
};

const prettyField = (_activity: string, field: string) => {
	if (HEADER_FIELD_LABEL[field]) {
		return HEADER_FIELD_LABEL[field];
	}
	return field;
};

export const shipmentAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
