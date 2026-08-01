import type { RequisitionStatusEnum } from '@repo/enums';

interface StatusConfig {
	label: string;
	color: string;
}

interface BadgeConfig {
	label: string;
	bg: string;
	text: string;
	border: string;
	color?: string;
}

export const REQUISITION_STATUS_CONFIG: Record<
	RequisitionStatusEnum,
	StatusConfig
> = {
	PENDING_FM: { label: 'Awaiting Factory Manager', color: 'bg-amber-400' },
	PENDING_PH: { label: 'Awaiting Purchase Head', color: 'bg-amber-400' },
	SOURCING: { label: 'In progress', color: 'bg-gray-800' },
	COMPARISON: { label: 'Comparing quotes', color: 'bg-blue-500' },
	ORDERED: { label: 'PO issued', color: 'bg-gray-800' },
	CLOSED: { label: 'Closed', color: 'bg-green-500' },
	REJECTED: { label: 'Rejected', color: 'bg-red-500' },
	NEEDS_REVISION: { label: 'Returned', color: 'bg-amber-400' },
	WITHDRAWN: { label: 'Withdrawn', color: 'bg-gray-400' },
	CANCELLED: { label: 'Cancelled', color: 'bg-red-500' },
};

export const REQUISITION_BADGE_CONFIG: Record<
	RequisitionStatusEnum,
	BadgeConfig | null
> = {
	PENDING_FM: {
		label: 'Awaiting Factory Manager',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
	},
	PENDING_PH: {
		label: 'Awaiting Purchase Head',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
	},
	SOURCING: {
		label: 'Handler assigned',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	COMPARISON: {
		label: 'Comparing quotes',
		bg: 'bg-blue-100 dark:bg-blue-900/40',
		text: 'text-blue-700 dark:text-blue-400',
		border: 'border-blue-300 dark:border-blue-700',
	},
	ORDERED: {
		label: 'PO issued - awaiting acknowledgment',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	CLOSED: {
		label: 'Completed',
		bg: 'bg-green-100 dark:bg-green-900/40',
		text: 'text-green-700 dark:text-green-400',
		border: 'border-green-300 dark:border-green-700',
	},
	REJECTED: {
		label: 'Rejected by Purchase Head',
		bg: 'bg-red-100 dark:bg-red-900/40',
		text: 'text-red-700 dark:text-red-400',
		border: 'border-red-300 dark:border-red-700',
	},
	NEEDS_REVISION: {
		label: 'Returned for revision',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
	},
	WITHDRAWN: {
		label: 'Withdrawn by requester',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
	},
	CANCELLED: {
		label: 'All line items cancelled',
		bg: 'bg-red-100 dark:bg-red-900/40',
		text: 'text-red-700 dark:text-red-400',
		border: 'border-red-300 dark:border-red-700',
	},
};

export const LINE_ITEM_STATUS_CONFIG: Record<string, BadgeConfig> = {
	PENDING_APPROVAL: {
		label: 'Pending',
		bg: 'bg-gray-100 dark:bg-gray-800',
		text: 'text-gray-700 dark:text-gray-400',
		border: 'border-gray-300 dark:border-gray-600',
		color: 'bg-gray-400',
	},
	APPROVED: {
		label: 'Approved',
		bg: 'bg-green-100 dark:bg-green-900/40',
		text: 'text-green-700 dark:text-green-400',
		border: 'border-green-300 dark:border-green-700',
		color: 'bg-green-500',
	},
	// Approved by the Factory Manager but the Purchase Head hasn't reviewed
	// this line yet - shares the underlying APPROVED db status with the fully
	// approved state, so it needs its own display-only pseudo-status.
	AWAITING_PH: {
		label: 'Awaiting Purchase Head',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
		color: 'bg-amber-500',
	},
	RETURNED: {
		label: 'Returned',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
		color: 'bg-amber-500',
	},
	CANCELLED: {
		label: 'Cancelled',
		bg: 'bg-red-100 dark:bg-red-900/40',
		text: 'text-red-700 dark:text-red-400',
		border: 'border-red-300 dark:border-red-700',
		color: 'bg-red-500',
	},
};

export const LINE_STATUS_CONFIG: Record<RequisitionStatusEnum, StatusConfig> = {
	PENDING_FM: { label: 'Pending', color: 'bg-amber-500' },
	PENDING_PH: { label: 'Pending', color: 'bg-amber-500' },
	SOURCING: { label: 'Approved', color: 'bg-green-500' },
	COMPARISON: { label: 'Approved', color: 'bg-green-500' },
	ORDERED: { label: 'Approved', color: 'bg-green-500' },
	CLOSED: { label: 'Approved', color: 'bg-green-500' },
	REJECTED: { label: 'Rejected', color: 'bg-red-500' },
	NEEDS_REVISION: { label: 'Returned', color: 'bg-amber-500' },
	WITHDRAWN: { label: 'Withdrawn', color: 'bg-gray-400' },
	CANCELLED: { label: 'Cancelled', color: 'bg-red-500' },
};
