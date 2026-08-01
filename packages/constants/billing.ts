export const VAT_RATE_OPTIONS = [
	{ value: '0_IMPORTS', label: '0% (imports)', rate: 0 },
	{ value: '5_STANDARD', label: '5% (standard)', rate: 0.05 },
] as const;

export const BILLING_EXPORT_HEADERS = [
	'Invoice Number',
	'PO Number',
	'Supplier',
	'Invoice Value',
	'Paid',
	'Pending',
	'Payment Status',
] as const;
