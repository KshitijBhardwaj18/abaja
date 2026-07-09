import type { InboxTag } from '@repo/types';

type TagVisual = {
	label: string;
	badge: string;
	pill: boolean;
};

export const INBOX_TAG_CONFIG: Record<Exclude<InboxTag, 'ALL'>, TagVisual> = {
	NEEDS_REPLY: {
		label: 'Needs reply',
		badge: 'bg-foreground text-background',
		pill: true,
	},
	TO_REVIEW: {
		label: 'To review',
		badge:
			'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900',
		pill: true,
	},
	DRAFT_READY: {
		label: 'Draft ready',
		badge: 'bg-muted text-foreground border border-border',
		pill: true,
	},
	WAITING_ON_SUPPLIER: {
		label: 'Waiting on supplier',
		badge: 'bg-muted text-muted-foreground border border-border',
		pill: true,
	},
	FYI: {
		label: 'FYI',
		badge: 'text-muted-foreground',
		pill: false,
	},
	REVIEWED: {
		label: 'Reviewed',
		badge: 'bg-muted text-foreground border border-border',
		pill: true,
	},
	RESOLVED: {
		label: 'Resolved',
		badge:
			'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
		pill: true,
	},
	UNCATEGORIZED: {
		label: 'Uncategorized',
		badge:
			'border border-amber-300 text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900',
		pill: true,
	},
	IGNORED: {
		label: 'Ignored',
		badge: 'text-muted-foreground',
		pill: false,
	},
};

export const INBOX_CHIP_ORDER: Exclude<InboxTag, 'ALL'>[] = [
	'NEEDS_REPLY',
	'TO_REVIEW',
	'DRAFT_READY',
	'WAITING_ON_SUPPLIER',
	'FYI',
	'REVIEWED',
	'RESOLVED',
	'UNCATEGORIZED',
	'IGNORED',
];
