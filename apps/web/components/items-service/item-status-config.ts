import type { ItemStatusEnum } from '@repo/enums';

interface StatusConfig {
	label: string;
	color: string;
	textColor: string;
}

export const ITEM_STATUS_CONFIG: Record<ItemStatusEnum, StatusConfig> = {
	PENDING_APPROVAL: {
		label: 'Pending approval',
		color: 'bg-amber-500',
		textColor: 'text-amber-500',
	},
	APPROVED: {
		label: 'Approved',
		color: 'bg-green-500',
		textColor: 'text-green-500',
	},
	REJECTED: {
		label: 'Rejected',
		color: 'bg-red-500',
		textColor: 'text-red-500',
	},
};
