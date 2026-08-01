import type { ItemStatusEnum } from '@repo/enums';

interface StatusConfig {
	label: string;
	color: string;
	textColor: string;
	bg: string;
	border: string;
}

export const ITEM_STATUS_CONFIG: Record<ItemStatusEnum, StatusConfig> = {
	PENDING_APPROVAL: {
		label: 'Pending approval',
		color: 'bg-amber-500',
		textColor: 'text-amber-700 dark:text-amber-400',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		border: 'border-amber-300 dark:border-amber-700',
	},
	APPROVED: {
		label: 'Approved',
		color: 'bg-green-500',
		textColor: 'text-green-700 dark:text-green-400',
		bg: 'bg-green-100 dark:bg-green-900/40',
		border: 'border-green-300 dark:border-green-700',
	},
	REJECTED: {
		label: 'Rejected',
		color: 'bg-red-500',
		textColor: 'text-red-700 dark:text-red-400',
		bg: 'bg-red-100 dark:bg-red-900/40',
		border: 'border-red-300 dark:border-red-700',
	},
};
