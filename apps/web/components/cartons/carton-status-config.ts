import type { CartonStatus } from '@repo/types';

export const CARTON_STATUS_BADGE: Record<
	CartonStatus,
	{ label: string; className: string }
> = {
	ACTIVE: {
		label: 'Active',
		className:
			'bg-green-500/10 text-green-800 dark:text-green-400 border border-green-500/40',
	},
	INACTIVE: {
		label: 'Inactive',
		className: 'bg-muted text-muted-foreground border border-border',
	},
};

export const CARTON_STATUS_OPTIONS = [
	{ label: 'Active', value: 'ACTIVE' },
	{ label: 'Inactive', value: 'INACTIVE' },
];
