export type AuditActivityMeta = {
	title: string;
	tag: string;
	dot: string;
};

export type AuditConfig = {
	activityMeta: Record<string, AuditActivityMeta>;
	prettyField: (activity: string, field: string) => string;
};

export const FALLBACK_ACTIVITY_META: AuditActivityMeta = {
	title: 'Activity',
	tag: 'Activity',
	dot: 'bg-muted-foreground/40',
};
