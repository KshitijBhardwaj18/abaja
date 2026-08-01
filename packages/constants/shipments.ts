import {
	FreightPoActionEnum,
	FreightPurchaseOrderStatusEnum,
} from '@repo/enums';

export {
	COMPARISON_CONFIRM_HEIGHT,
	COMPARISON_HEADER_HEIGHT,
	COMPARISON_ROW_HEIGHT,
} from './comparison';

export const SHIPMENT_EXPORT_HEADERS = [
	'Request Number',
	'PO Number',
	'Mode',
	'Status',
	'POL',
	'POD',
	'Cargo Ready',
	'Need By',
] as const;

export const COMMODITY_OPTIONS = [
	{ value: 'GENERAL', label: 'General' },
	{ value: 'HAZARDOUS', label: 'Hazardous' },
	{ value: 'PERISHABLE', label: 'Perishable' },
	{ value: 'TEMPERATURE_CONTROLLED', label: 'Temperature-controlled' },
] as const;

export const LOAD_TYPE_OPTIONS = [
	{ value: 'FTL', label: 'FTL' },
	{ value: 'LTL', label: 'LTL' },
] as const;

export const SERVICE_LEVEL_OPTIONS = [
	{ value: 'EXPRESS', label: 'Express' },
	{ value: 'ECONOMY', label: 'Economy' },
] as const;

export const FREIGHT_STATUS_OPTIONS = [
	{ value: 'NOT_SENT', label: 'Not sent' },
	{ value: 'RFQ_SENT', label: 'RFQ sent' },
	{ value: 'PO_ISSUED', label: 'PO issued' },
	{ value: 'IN_TRANSIT', label: 'In transit' },
	{ value: 'DELIVERED', label: 'Delivered' },
	{ value: 'CANCELLED', label: 'Cancelled' },
] as const;

export const PACKAGE_TYPE_OPTIONS = [
	{ value: 'Bundle', label: 'Bundle' },
	{ value: 'Crate', label: 'Crate' },
	{ value: 'Drum', label: 'Drum' },
	{ value: 'Carton', label: 'Carton' },
	{ value: 'Pallet', label: 'Pallet' },
	{ value: 'Bag', label: 'Bag' },
	{ value: 'Box', label: 'Box' },
] as const;

export const VOLUME_WEIGHT_DIVISOR = 5000;

export const FREIGHT_SUPPLIER_STATUS_CONFIG: Record<
	string,
	{ label: string; dot: string; bg: string; border: string }
> = {
	DRAFT: {
		label: 'Not sent',
		dot: 'bg-gray-400',
		bg: 'bg-gray-100 dark:bg-gray-800',
		border: 'border-gray-300 dark:border-gray-600',
	},
	INVITED: {
		label: 'Awaiting',
		dot: 'bg-amber-500 dark:bg-amber-400',
		bg: 'bg-amber-50 dark:bg-amber-900/40',
		border: 'border-amber-300 dark:border-amber-700',
	},
	QUOTE_DRAFTED: {
		label: 'Quote drafted',
		dot: 'bg-amber-500 dark:bg-amber-400',
		bg: 'bg-amber-50 dark:bg-amber-900/40',
		border: 'border-amber-300 dark:border-amber-700',
	},
	RESPONDED: {
		label: 'Quote in',
		dot: 'bg-gray-800 dark:bg-gray-300',
		bg: 'bg-gray-100 dark:bg-gray-800',
		border: 'border-gray-300 dark:border-gray-600',
	},
	DECLINED: {
		label: 'Declined',
		dot: 'bg-red-500 dark:bg-red-400',
		bg: 'bg-red-100 dark:bg-red-900/40',
		border: 'border-red-300 dark:border-red-700',
	},
	AWARDED: {
		label: 'Awarded',
		dot: 'bg-green-600 dark:bg-green-400',
		bg: 'bg-green-100 dark:bg-green-900/40',
		border: 'border-green-300 dark:border-green-700',
	},
};

export const RATE_BASIS_OPTIONS = [
	{ value: 'per kg chargeable', label: 'per kg chargeable' },
	{ value: 'per W/M', label: 'per W/M' },
	{ value: 'lumpsum', label: 'lumpsum' },
] as const;

export const MODE_OF_TRANSPORT_OPTIONS = [
	{ value: 'AIR', label: 'Air' },
	{ value: 'SEA', label: 'Sea' },
	{ value: 'ROAD', label: 'Road' },
	{ value: 'COURIER', label: 'Courier' },
] as const;

export const INCOTERM_OPTIONS = [
	{ value: 'EXW', label: 'EXW — Ex Works' },
	{ value: 'FCA', label: 'FCA — Free Carrier' },
	{ value: 'FAS', label: 'FAS — Free Alongside Ship' },
	{ value: 'FOB', label: 'FOB — Free On Board' },
	{ value: 'CFR', label: 'CFR — Cost & Freight' },
	{ value: 'CIF', label: 'CIF — Cost, Insurance & Freight' },
	{ value: 'CPT', label: 'CPT — Carriage Paid To' },
	{ value: 'CIP', label: 'CIP — Carriage & Insurance Paid To' },
	{ value: 'DAP', label: 'DAP — Delivered At Place' },
	{ value: 'DPU', label: 'DPU — Delivered At Place Unloaded' },
	{ value: 'DDP', label: 'DDP — Delivered Duty Paid' },
] as const;

export const COMPARISON_PREDEFINED_ROWS = [
	{ key: 'incoterm', label: 'Incoterm' },
	{ key: 'transitDays', label: 'Transit days' },
	{ key: 'rateValidity', label: 'Rate validity' },
	{ key: 'paymentTerms', label: 'Payment terms' },
	{ key: 'certifications', label: 'Certifications' },
] as const;

export const DEFAULT_CURRENCY = 'OMR';

export const FREIGHT_PO_STATUS_CONFIG: Record<
	FreightPurchaseOrderStatusEnum,
	{ label: string; color: string }
> = {
	DRAFT: { label: 'Draft', color: 'bg-gray-400' },
	PENDING_PH: { label: 'Awaiting approval', color: 'bg-amber-400' },
	RETURNED_BY_PH: { label: 'Revision required', color: 'bg-red-500' },
	APPROVED: { label: 'Approved', color: 'bg-green-500' },
	SENT: { label: 'Sent to supplier', color: 'bg-blue-500' },
	ACKNOWLEDGED: { label: 'Acknowledged', color: 'bg-green-600' },
	CANCELLED: { label: 'Cancelled', color: 'bg-red-500' },
};

export const FREIGHT_PO_ACTION_MESSAGES: Record<FreightPoActionEnum, string> = {
	[FreightPoActionEnum.SUBMIT]: 'Submitted for approval',
	[FreightPoActionEnum.RESUBMIT]: 'Resubmitted for approval',
	[FreightPoActionEnum.APPROVE]: 'Purchase order approved',
	[FreightPoActionEnum.RETURN]: 'Returned for revision',
	[FreightPoActionEnum.SEND]: 'Sent to supplier',
	[FreightPoActionEnum.ACKNOWLEDGE]: 'Purchase order acknowledged',
};
