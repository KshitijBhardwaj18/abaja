import type { ImportDocumentStatus } from '@repo/types';

export const EXEMPTION_STATUS_BADGE: Record<
	ImportDocumentStatus,
	{ label: string; className: string }
> = {
	ACTIVE: {
		label: 'Active',
		className:
			'bg-green-500/10 text-green-800 dark:text-green-400 border border-green-500/40',
	},
	USED_UP: {
		label: 'Used Up',
		className:
			'bg-orange-500/10 text-orange-800 dark:text-orange-400 border border-orange-500/40',
	},
	EXPIRED: {
		label: 'Expired',
		className:
			'bg-red-500/10 text-red-800 dark:text-red-400 border border-red-500/40',
	},
	INACTIVE: {
		label: 'Inactive',
		className: 'bg-muted text-muted-foreground border border-border',
	},
};

export const EXEMPTION_STATUS_OPTIONS = [
	{ label: 'Active', value: 'ACTIVE' },
	{ label: 'Used Up', value: 'USED_UP' },
	{ label: 'Expired', value: 'EXPIRED' },
	{ label: 'Inactive', value: 'INACTIVE' },
];
