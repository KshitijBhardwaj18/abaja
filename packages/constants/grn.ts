export const GRN_REASONS = [
	{ value: 'QUANTITY_VARIANCE', label: 'Quantity variance / partial receipt' },
	{ value: 'DAMAGED_GOODS', label: 'Damaged goods (QC non-conformance)' },
	{ value: 'OTHER', label: 'Other' },
] as const;

export type GrnReason = (typeof GRN_REASONS)[number]['value'];
