interface DecisionDisplay {
	label: string;
	color: string;
	bg: string;
	text: string;
	border: string;
}

const SKIPPED: DecisionDisplay = {
	label: 'Not Required',
	color: 'bg-gray-400',
	bg: 'bg-gray-100 dark:bg-gray-800',
	text: 'text-gray-700 dark:text-gray-400',
	border: 'border-gray-300 dark:border-gray-600',
};
const PENDING: DecisionDisplay = {
	label: 'Pending',
	color: 'bg-amber-500',
	bg: 'bg-amber-100 dark:bg-amber-900/40',
	text: 'text-amber-700 dark:text-amber-400',
	border: 'border-amber-300 dark:border-amber-700',
};

const DECISION_MAP: Record<string, DecisionDisplay> = {
	APPROVED: {
		label: 'Approved',
		color: 'bg-green-500',
		bg: 'bg-green-100 dark:bg-green-900/40',
		text: 'text-green-700 dark:text-green-400',
		border: 'border-green-300 dark:border-green-700',
	},
	SKIPPED,
	NEEDS_REVISION: {
		label: 'Returned for revision',
		color: 'bg-amber-500',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		text: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-300 dark:border-amber-700',
	},
	REJECTED: {
		label: 'Rejected',
		color: 'bg-red-500',
		bg: 'bg-red-100 dark:bg-red-900/40',
		text: 'text-red-700 dark:text-red-400',
		border: 'border-red-300 dark:border-red-700',
	},
};

export function getDecisionDisplay(
	decision?: string | null,
	skipped?: boolean
): DecisionDisplay {
	if (skipped) return SKIPPED;
	if (!decision) return PENDING;
	return (
		DECISION_MAP[decision.toUpperCase()] ?? {
			label: decision.charAt(0).toUpperCase() + decision.slice(1).toLowerCase(),
			color: 'bg-muted-foreground/40',
			bg: 'bg-muted',
			text: 'text-muted-foreground',
			border: 'border-border',
		}
	);
}
