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
	DELETED: {
		title: 'Freight request deleted',
		tag: 'Shipment',
		dot: 'bg-red-500',
	},
	FORWARDERS_ADDED: {
		title: 'Forwarders added',
		tag: 'RFQ',
		dot: 'bg-blue-500',
	},
	FORWARDER_REMOVED: {
		title: 'Forwarder removed',
		tag: 'RFQ',
		dot: 'bg-red-500',
	},
	RFQ_SENT: {
		title: 'RFQ sent to forwarders',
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
	UNAWARDED: {
		title: 'Award removed',
		tag: 'Workflow',
		dot: 'bg-amber-500',
	},
	REMINDER_SENT: {
		title: 'Reminder sent',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	QUOTE_FIELD_ADDED: {
		title: 'Quote field added',
		tag: 'RFQ',
		dot: 'bg-blue-500',
	},
	QUOTE_FIELD_RENAMED: {
		title: 'Quote field renamed',
		tag: 'RFQ',
		dot: 'bg-muted-foreground/40',
	},
	QUOTE_FIELD_DELETED: {
		title: 'Quote field deleted',
		tag: 'RFQ',
		dot: 'bg-red-500',
	},
	PO_CREATED: {
		title: 'Freight PO created',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_UPDATED: {
		title: 'Freight PO updated',
		tag: 'PO',
		dot: 'bg-muted-foreground/40',
	},
	PO_SUBMITTED: {
		title: 'Freight PO submitted for approval',
		tag: 'PO',
		dot: 'bg-blue-500',
	},
	PO_RESUBMITTED: {
		title: 'Freight PO resubmitted',
		tag: 'PO',
		dot: 'bg-blue-500',
	},
	PO_APPROVED: {
		title: 'Freight PO approved',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_RETURNED: {
		title: 'Freight PO returned for revision',
		tag: 'PO',
		dot: 'bg-amber-500',
	},
	PO_SENT: {
		title: 'Freight PO sent to supplier',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_ACKNOWLEDGED: {
		title: 'Freight PO acknowledged',
		tag: 'PO',
		dot: 'bg-emerald-500',
	},
	PO_CANCELLED: {
		title: 'Freight PO cancelled',
		tag: 'PO',
		dot: 'bg-red-500',
	},
	CANCELLED: {
		title: 'Freight request cancelled',
		tag: 'Workflow',
		dot: 'bg-red-500',
	},
};

const FIELD_LABEL: Record<string, string> = {
	requestNumber: 'Request number',
	purchaseOrder: 'Purchase order',
	modeOfTransport: 'Mode of transport',
	containerType: 'Container type',
	loadType: 'Load type',
	serviceLevel: 'Service level',
	commodity: 'Commodity',
	pol: 'Port of loading',
	pod: 'Port of discharge',
	originCity: 'Origin city',
	destinationCity: 'Destination city',
	borderCrossing: 'Border crossing',
	cargoReadyDate: 'Cargo ready date',
	needByDate: 'Need-by date',
	quoteDeadline: 'Quote deadline',
	pickupAddress: 'Pickup address',
	deliveryOrganisation: 'Delivery organisation',
	deliveryAddress: 'Delivery address',
	specialRequirements: 'Special requirements',
	cargoItems: 'Cargo items',
	status: 'Status',
	awardedSupplierId: 'Awarded supplier',
	awardedSupplier: 'Awarded supplier',
	forwarders: 'Forwarders',
	forwarder: 'Forwarder',
	sentTo: 'Sent to',
	supplier: 'Supplier',
	totalAddedCost: 'Total added cost',
	remindedForwarders: 'Reminded forwarders',
	poNumber: 'PO number',
	reason: 'Reason',
	etdDate: 'ETD date',
	etaDate: 'ETA date',
	subject: 'Subject',
	documentRef: 'Document reference',
	paymentTerms: 'Payment terms',
	termsAndConditions: 'Terms & conditions',
	requiredDocuments: 'Required documents',
	quoteField: 'Quote field',
};

const prettyField = (_activity: string, field: string) => {
	return FIELD_LABEL[field] ?? field;
};

export const shipmentAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};
