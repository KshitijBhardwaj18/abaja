export const SUPPLIERS_EXPORT_HEADERS = [
	'Supplier',
	'Code',
	'Email',
	'Types',
	'Country',
	'Categories',
	'Onboarding Status',
] as const;

export const SUPPLIERS_IMPORT_HEADERS = [
	'Supplier',
	'Email',
	'Types',
	'Country',
	'Categories',
] as const;

export const SUPPLIER_TYPE_OPTIONS = [
	{ value: 'MANUFACTURER', label: 'Manufacturer' },
	{ value: 'DISTRIBUTOR', label: 'Distributor' },
	{ value: 'TRADER', label: 'Trader' },
	{ value: 'SERVICE_PROVIDER', label: 'Service Provider' },
	{ value: 'CONTRACTOR', label: 'Contractor' },
	{ value: 'AGENT', label: 'Agent' },
	{
		value: 'CLEARING_AND_FREIGHT_FORWARDING',
		label: 'Clearing & Freight Forwarding',
	},
] as const;

export const SUPPLIER_ONBOARDING_STATUS_META = {
	NOT_STARTED: { label: 'Not started', dot: 'bg-muted-foreground' },
	AWAITING_SUPPLIER: { label: 'Awaiting Supplier', dot: 'bg-amber-500' },
	IN_PROGRESS: { label: 'Partially Completed', dot: 'bg-foreground' },
	UNDER_REVIEW: { label: 'Under Review', dot: 'bg-blue-500' },
	APPROVED: { label: 'Approved', dot: 'bg-emerald-500' },
	REJECTED: { label: 'Rejected', dot: 'bg-red-500' },
} as const;

export const SUPPLIER_ONBOARDING_STATUS_OPTIONS = Object.entries(
	SUPPLIER_ONBOARDING_STATUS_META
).map(([value, meta]) => ({ value, label: meta.label }));

export const SUPPLIER_STATUS_OPTIONS = [
	{ value: 'ACTIVE', label: 'Active' },
	{ value: 'INACTIVE', label: 'Inactive' },
] as const;
