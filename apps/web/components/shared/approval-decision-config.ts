interface DecisionDisplay {
	label: string;
	color: string;
}

const SKIPPED: DecisionDisplay = { label: 'Skipped', color: 'bg-amber-500' };
const PENDING: DecisionDisplay = {
	label: 'Pending',
	color: 'bg-muted-foreground/40',
};

const DECISION_MAP: Record<string, DecisionDisplay> = {
	APPROVED: { label: 'Approved', color: 'bg-green-500' },
	SKIPPED,
	NEEDS_REVISION: { label: 'Returned for revision', color: 'bg-amber-500' },
	REJECTED: { label: 'Rejected', color: 'bg-red-500' },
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
		}
	);
}
