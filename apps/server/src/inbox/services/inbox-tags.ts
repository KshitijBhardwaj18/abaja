import { EmailActionTag, type Prisma } from '@repo/db';
import type { InboxTag } from '@repo/types';

export type DerivableTag = Exclude<InboxTag, 'ALL'>;

const TAG_PRIORITY: DerivableTag[] = [
	'IGNORED',
	'UNCATEGORIZED',
	'RESOLVED',
	'REVIEWED',
	'DRAFT_READY',
	'WAITING_ON_SUPPLIER',
	'TO_REVIEW',
	'FYI',
	'NEEDS_REPLY',
];

export const INBOX_CHIP_ORDER: DerivableTag[] = [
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

type EmailShape = {
	id: string;
	actionTag: EmailActionTag | null;
	matchedRfqSupplierId: string | null;
};

function ownWhere(
	tag: DerivableTag,
	draftReadyIds: string[]
): Prisma.InboundEmailWhereInput {
	switch (tag) {
		case 'IGNORED':
			return { actionTag: EmailActionTag.IGNORED };
		case 'UNCATEGORIZED':
			return { matchedRfqSupplierId: null };
		case 'REVIEWED':
			return { actionTag: EmailActionTag.REVIEWED };
		case 'RESOLVED':
			return { actionTag: EmailActionTag.RESOLVED };
		case 'DRAFT_READY':
			return { id: { in: draftReadyIds } };
		case 'WAITING_ON_SUPPLIER':
			return { actionTag: EmailActionTag.AWAITING_SUPPLIER };
		case 'TO_REVIEW':
			return { actionTag: EmailActionTag.TO_REVIEW };
		case 'FYI':
			return { actionTag: EmailActionTag.INFORMATIONAL };
		case 'NEEDS_REPLY':
			return { actionTag: EmailActionTag.TO_RESPOND };
	}
}

export function exclusiveTagWhere(
	tag: DerivableTag,
	draftReadyIds: string[]
): Prisma.InboundEmailWhereInput {
	const priorityIndex = TAG_PRIORITY.indexOf(tag);
	const higher = TAG_PRIORITY.slice(0, priorityIndex).map((t) =>
		ownWhere(t, draftReadyIds)
	);
	const own = ownWhere(tag, draftReadyIds);
	return higher.length > 0 ? { AND: [own, { NOT: higher }] } : own;
}

export function deriveTag(
	email: EmailShape,
	draftReadyIds: Set<string>
): DerivableTag {
	if (email.actionTag === EmailActionTag.IGNORED) return 'IGNORED';
	if (email.matchedRfqSupplierId === null) return 'UNCATEGORIZED';
	if (email.actionTag === EmailActionTag.RESOLVED) return 'RESOLVED';
	if (email.actionTag === EmailActionTag.REVIEWED) return 'REVIEWED';
	if (draftReadyIds.has(email.id)) return 'DRAFT_READY';
	if (email.actionTag === EmailActionTag.AWAITING_SUPPLIER)
		return 'WAITING_ON_SUPPLIER';
	if (email.actionTag === EmailActionTag.TO_REVIEW) return 'TO_REVIEW';
	if (email.actionTag === EmailActionTag.INFORMATIONAL) return 'FYI';
	return 'NEEDS_REPLY';
}
