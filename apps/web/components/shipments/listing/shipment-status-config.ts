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
		bg: 'bg-gray-100 dark:bg-gray-800',
		border: 'border-gray-300 dark:border-gray-600',
	},
	RFQ_SENT: {
		label: 'RFQ sent',
		dot: 'bg-gray-800 dark:bg-gray-300',
		bg: 'bg-gray-200 dark:bg-gray-700',
		border: 'border-gray-300 dark:border-gray-600',
	},
	PO_ISSUED: {
		label: 'PO issued',
		dot: 'bg-green-600 dark:bg-green-400',
		bg: 'bg-green-100 dark:bg-green-900/40',
		border: 'border-green-300 dark:border-green-700',
	},
	IN_TRANSIT: {
		label: 'In transit',
		dot: 'bg-purple-500 dark:bg-purple-400',
		bg: 'bg-purple-100 dark:bg-purple-900/40',
		border: 'border-purple-300 dark:border-purple-700',
	},
	DELIVERED: {
		label: 'Delivered',
		dot: 'bg-green-500 dark:bg-green-400',
		bg: 'bg-green-100 dark:bg-green-900/40',
		border: 'border-green-300 dark:border-green-700',
	},
	CANCELLED: {
		label: 'Cancelled',
		dot: 'bg-red-500 dark:bg-red-400',
		bg: 'bg-red-100 dark:bg-red-900/40',
		border: 'border-red-300 dark:border-red-700',
	},
};

export const MODE_SHORT_LABELS: Record<ModeOfTransportEnum, string> = {
	AIR: 'Air',
	SEA: 'Sea',
	ROAD: 'Road',
	COURIER: 'Courier',
};
