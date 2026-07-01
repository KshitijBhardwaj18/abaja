import { POStatusEnum } from '@repo/enums';

export const FLOW_STEPS = [
	{ key: 'DRAFT', label: 'Draft' },
	{ key: 'PENDING_PH', label: 'PH sign-off' },
	{ key: 'APPROVED', label: 'Approved' },
	{ key: 'SENT', label: 'Sent' },
	{ key: 'ACKNOWLEDGED', label: 'Acknowledged' },
] as const;

export const STATUS_DISPLAY: Record<
	POStatusEnum,
	{ label: string; color: string }
> = {
	[POStatusEnum.DRAFT]: { label: 'Draft', color: 'bg-gray-400' },
	[POStatusEnum.PENDING_PH]: {
		label: 'Awaiting Purchase Head',
		color: 'bg-yellow-400',
	},
	[POStatusEnum.RETURNED_BY_PH]: {
		label: 'Returned by Purchase Head',
		color: 'bg-red-500',
	},
	[POStatusEnum.APPROVED]: {
		label: 'Approved \u2014 ready to send',
		color: 'bg-black dark:bg-white',
	},
	[POStatusEnum.SENT]: {
		label: 'Sent to supplier',
		color: 'bg-black dark:bg-white',
	},
	[POStatusEnum.ACKNOWLEDGED]: {
		label: 'Acknowledged',
		color: 'bg-green-500',
	},
	[POStatusEnum.CANCELLED]: {
		label: 'Cancelled',
		color: 'bg-red-500',
	},
};

export function getActiveStepIndex(status: POStatusEnum): number {
	if (status === POStatusEnum.RETURNED_BY_PH) return 0;
	const idx = FLOW_STEPS.findIndex((s) => s.key === status);
	return idx === -1 ? 0 : idx;
}
