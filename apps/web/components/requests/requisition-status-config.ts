import type { RequisitionStatusEnum } from '@repo/enums';

interface StatusConfig {
	label: string;
	color: string;
}

interface BadgeConfig {
	label: string;
	bg: string;
	text: string;
}

export const REQUISITION_STATUS_CONFIG: Record<
	RequisitionStatusEnum,
	StatusConfig
> = {
	DRAFT: { label: 'Draft', color: 'bg-gray-400' },
	PENDING_FM: { label: 'Pending approval (FM)', color: 'bg-amber-400' },
	PENDING_PH: { label: 'Pending approval (PH)', color: 'bg-amber-400' },
	SOURCING: { label: 'In progress', color: 'bg-gray-800' },
	COMPARISON: { label: 'Comparing quotes', color: 'bg-blue-500' },
	ORDERED: { label: 'PO issued', color: 'bg-gray-800' },
	CLOSED: { label: 'Closed', color: 'bg-green-500' },
	REJECTED: { label: 'Rejected', color: 'bg-red-500' },
	NEEDS_REVISION: { label: 'Returned', color: 'bg-amber-400' },
	WITHDRAWN: { label: 'Withdrawn', color: 'bg-gray-400' },
};

export const REQUISITION_BADGE_CONFIG: Record<
	RequisitionStatusEnum,
	BadgeConfig | null
> = {
	DRAFT: null,
	PENDING_FM: {
		label: 'Awaiting Factory Manager',
		bg: 'bg-amber-100 dark:bg-amber-500/10',
		text: 'text-amber-700 dark:text-amber-400',
	},
	PENDING_PH: {
		label: 'Awaiting Purchase Head',
		bg: 'bg-blue-100 dark:bg-blue-500/10',
		text: 'text-blue-700 dark:text-blue-400',
	},
	SOURCING: {
		label: 'Handler assigned',
		bg: 'bg-gray-100 dark:bg-gray-500/10',
		text: 'text-gray-700 dark:text-gray-400',
	},
	COMPARISON: {
		label: 'Comparing quotes',
		bg: 'bg-blue-100 dark:bg-blue-500/10',
		text: 'text-blue-700 dark:text-blue-400',
	},
	ORDERED: {
		label: 'PO issued \u2014 awaiting acknowledgment',
		bg: 'bg-gray-100 dark:bg-gray-500/10',
		text: 'text-gray-700 dark:text-gray-400',
	},
	CLOSED: {
		label: 'Completed',
		bg: 'bg-green-100 dark:bg-green-500/10',
		text: 'text-green-700 dark:text-green-400',
	},
	REJECTED: {
		label: 'Rejected by Purchase Head',
		bg: 'bg-red-100 dark:bg-red-500/10',
		text: 'text-red-700 dark:text-red-400',
	},
	NEEDS_REVISION: {
		label: 'Returned for revision',
		bg: 'bg-amber-100 dark:bg-amber-500/10',
		text: 'text-amber-700 dark:text-amber-400',
	},
	WITHDRAWN: {
		label: 'Withdrawn by requester',
		bg: 'bg-gray-100 dark:bg-gray-500/10',
		text: 'text-gray-700 dark:text-gray-400',
	},
};

export const LINE_ITEM_STATUS_CONFIG: Record<string, StatusConfig> = {
	PENDING_APPROVAL: { label: 'Pending', color: 'bg-muted-foreground/40' },
	APPROVED: { label: 'Approved', color: 'bg-green-500' },
	RETURNED: { label: 'Returned', color: 'bg-amber-500' },
	CANCELLED: { label: 'Cancelled', color: 'bg-red-500' },
};

export const LINE_STATUS_CONFIG: Record<RequisitionStatusEnum, StatusConfig> = {
	DRAFT: { label: 'Draft', color: 'bg-gray-400' },
	PENDING_FM: { label: 'Pending', color: 'bg-amber-500' },
	PENDING_PH: { label: 'Pending', color: 'bg-amber-500' },
	SOURCING: { label: 'Approved', color: 'bg-green-500' },
	COMPARISON: { label: 'Approved', color: 'bg-green-500' },
	ORDERED: { label: 'Approved', color: 'bg-green-500' },
	CLOSED: { label: 'Approved', color: 'bg-green-500' },
	REJECTED: { label: 'Rejected', color: 'bg-red-500' },
	NEEDS_REVISION: { label: 'Returned', color: 'bg-amber-500' },
	WITHDRAWN: { label: 'Withdrawn', color: 'bg-gray-400' },
};
