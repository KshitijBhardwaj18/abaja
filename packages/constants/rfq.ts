export const PAYMENT_TERMS_OPTIONS = [
	{ value: '100_advance', label: '100% advance' },
	{ value: '50_advance_50_delivery', label: '50% advance, 50% on delivery' },
	{ value: '30_days_net', label: '30 days net' },
	{ value: '45_days_net', label: '45 days net' },
	{ value: '60_days_net', label: '60 days net' },
	{ value: 'against_documents', label: 'Against documents' },
	{ value: '60_days_lc', label: '60 days LC' },
	{ value: 'cash_on_delivery', label: 'Cash on delivery' },
] as const;
