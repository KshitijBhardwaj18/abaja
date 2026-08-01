import type { AuditFieldChange, AuditValue } from '@repo/types';

// cash-purchases and daily-contracts audit services each re-implemented
// these two closures verbatim (only the list of fields passed to them
// differed) - pulling them out here is the one bit of real duplicated
// logic worth sharing; the field lists themselves stay in each service
// since they're genuinely domain-specific.

/** Appends a change entry for a field that only has a "to" value (create). */
export function addAuditField(
	changes: AuditFieldChange[],
	field: string,
	value: AuditValue
) {
	if (value !== null && value !== undefined && value !== '') {
		changes.push({ field, from: null, to: value });
	}
}

/** Appends a change entry only if the before/after values actually differ (update). */
export function diffAuditField(
	changes: AuditFieldChange[],
	field: string,
	from: AuditValue,
	to: AuditValue
) {
	const f = from ?? null;
	const t = to ?? null;
	if (String(f) !== String(t)) {
		changes.push({ field, from: f, to: t });
	}
}
