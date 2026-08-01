export const PURCHASE_TYPE_OPTIONS = [
	{ label: 'Local', value: 'LOCAL' },
	{ label: 'Import', value: 'IMPORT' },
] as const;

export const VAT_OPTIONS = [
	{ label: '0%', value: '0' },
	{ label: '5%', value: '5' },
	{ label: '10%', value: '10' },
] as const;

export const DURATION_OPTIONS = [
	{ label: 'Monthly', value: 'Monthly' },
	{ label: 'Quarterly', value: 'Quarterly' },
	{ label: 'Half Yearly', value: 'Half Yearly' },
	{ label: 'Yearly', value: 'Yearly' },
] as const;

export const DAILY_CONTRACTS_EXPORT_HEADERS = [
	'DC Number',
	'Organisation',
	'Category',
	'Supplier',
	'Contract Amount',
	'PO Number',
	'ISO Reference',
	'Issue Date',
	'Duration',
	'Expiry Date',
	'Delivery Terms',
	'Payment Terms',
	'Deliver To',
	'Supplier Contact',
	'Notes / Special Terms',
] as const;
