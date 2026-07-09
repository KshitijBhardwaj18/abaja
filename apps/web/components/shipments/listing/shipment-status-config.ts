import type {
	FreightRequestStatusEnum,
	ModeOfTransportEnum,
} from '@repo/enums';

interface StatusConfig {
	label: string;
	dot: string;
	bg: string;
	border: string;
}

export const SHIPMENT_STATUS_CONFIG: Record<
	FreightRequestStatusEnum,
	StatusConfig
> = {
	NOT_SENT: {
		label: 'Not sent',
		dot: 'bg-gray-400',
		bg: 'bg-gray-100',
		border: 'border-gray-300',
	},
	RFQ_SENT: {
		label: 'RFQ sent',
		dot: 'bg-gray-800',
		bg: 'bg-gray-200',
		border: 'border-gray-300',
	},
	PO_ISSUED: {
		label: 'PO issued',
		dot: 'bg-green-600',
		bg: 'bg-green-100',
		border: 'border-green-300',
	},
	IN_TRANSIT: {
		label: 'In transit',
		dot: 'bg-purple-500',
		bg: 'bg-purple-100',
		border: 'border-purple-300',
	},
	DELIVERED: {
		label: 'Delivered',
		dot: 'bg-green-500',
		bg: 'bg-green-100',
		border: 'border-green-300',
	},
	CANCELLED: {
		label: 'Cancelled',
		dot: 'bg-red-500',
		bg: 'bg-red-100',
		border: 'border-red-300',
	},
};

export const MODE_SHORT_LABELS: Record<ModeOfTransportEnum, string> = {
	BY_AIR: 'Air',
	BY_SEA: 'Sea',
	BY_ROAD: 'Road',
	BY_COURIER: 'Courier',
};
