import type { RfqSupplierStatus } from '@repo/types';

interface StatusConfig {
	label: string;
	color: string;
	bg: string;
	text: string;
	border: string;
}

export const RFQ_STATUS_CONFIG = {
	DRAFT: {
		label: 'Draft',
		color: 'bg-muted-foreground/40',
		bg: 'bg-muted',
		text: 'text-muted-foreground',
		border: 'border-border',
	},
	SENT: {
		label: 'Sent to suppliers',
		color: 'bg-gray-900 dark:bg-gray-100',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-900 dark:text-gray-100',
		border: 'border-gray-300 dark:border-gray-600',
	},
	AWARDED: {
		label: 'Awarded',
		color: 'bg-green-600',
		bg: 'bg-green-100 dark:bg-green-900/40',
		text: 'text-green-700 dark:text-green-400',
		border: 'border-green-300 dark:border-green-700',
	},
} as const;

export const RFQ_SUPPLIER_STATUS_CONFIG: Record<
	RfqSupplierStatus,
	StatusConfig
> = {
	DRAFT: {
		label: 'Draft',
		color: 'bg-gray-400',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	INVITED: {
		label: 'Invited',
		color: 'bg-gray-400',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	QUOTE_DRAFTED: {
		label: 'Quote drafted',
		color: 'bg-purple-500',
		bg: 'bg-purple-100 dark:bg-purple-900/40',
		text: 'text-purple-700 dark:text-purple-400',
		border: 'border-purple-300 dark:border-purple-700',
	},
	RESPONDED: {
		label: 'Quote in',
		color: 'bg-gray-500',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	DECLINED: {
		label: 'Declined',
		color: 'bg-red-500',
		bg: 'bg-red-100 dark:bg-red-900/40',
		text: 'text-red-700 dark:text-red-400',
		border: 'border-red-300 dark:border-red-700',
	},
	LOCKED: {
		label: 'Locked',
		color: 'bg-amber-500',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
	},
};
