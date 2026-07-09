import { FreightPurchaseOrderStatusEnum } from '@repo/enums';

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
		bg: 'bg-gray-100',
		border: 'border-gray-300',
	},
	INVITED: {
		label: 'Awaiting',
		dot: 'bg-amber-500',
		bg: 'bg-amber-50',
		border: 'border-amber-300',
	},
	QUOTE_DRAFTED: {
		label: 'Quote drafted',
		dot: 'bg-amber-500',
		bg: 'bg-amber-50',
		border: 'border-amber-300',
	},
	RESPONDED: {
		label: 'Quote in',
		dot: 'bg-gray-800',
		bg: 'bg-gray-100',
		border: 'border-gray-300',
	},
	DECLINED: {
		label: 'Declined',
		dot: 'bg-red-500',
		bg: 'bg-red-100',
		border: 'border-red-300',
	},
	AWARDED: {
		label: 'Awarded',
		dot: 'bg-green-600',
		bg: 'bg-green-100',
		border: 'border-green-300',
	},
};

export const RATE_BASIS_OPTIONS = [
	{ value: 'per kg chargeable', label: 'per kg chargeable' },
	{ value: 'per W/M', label: 'per W/M' },
	{ value: 'lumpsum', label: 'lumpsum' },
] as const;

export const MODE_OF_TRANSPORT_OPTIONS = [
	{ value: 'BY_AIR', label: 'Air' },
	{ value: 'BY_SEA', label: 'Sea' },
	{ value: 'BY_ROAD', label: 'Road' },
	{ value: 'BY_COURIER', label: 'Courier' },
] as const;

export const COMPARISON_ROW_HEIGHT = 44;
export const COMPARISON_HEADER_HEIGHT = 80;
export const COMPARISON_CONFIRM_HEIGHT = 56;

export const DEFAULT_CURRENCY = 'OMR';

export const FREIGHT_PO_STATUS_CONFIG: Record<
	FreightPurchaseOrderStatusEnum,
	{ label: string; color: string }
> = {
	DRAFT: { label: 'Draft', color: 'bg-gray-400' },
	SENT: { label: 'Sent', color: 'bg-blue-500' },
	PENDING_PH: { label: 'Pending PH', color: 'bg-amber-400' },
	RETURNED_BY_PH: { label: 'Returned by PH', color: 'bg-red-500' },
	APPROVED: { label: 'Approved', color: 'bg-green-500' },
	ACKNOWLEDGED: { label: 'Acknowledged', color: 'bg-green-500' },
	CANCELLED: { label: 'Cancelled', color: 'bg-red-500' },
};
