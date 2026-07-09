import { Injectable } from '@nestjs/common';
import {
	EmailActionTag,
	EmailIntent,
	OutboundEmailCategory,
	OutboundEmailStatus,
	type Prisma,
	QuoteReviewStatus,
	ReplyState,
} from '@repo/db';

const TERMINAL_TAGS: ReadonlySet<EmailActionTag> = new Set([
	EmailActionTag.IGNORED,
	EmailActionTag.REVIEWED,
	EmailActionTag.RESOLVED,
]);

type InboundRow = {
	id: string;
	receivedAt: Date;
	reviewStatus: QuoteReviewStatus | null;
	replyState: ReplyState;
	supersededById: string | null;
	actionTag: EmailActionTag | null;
};

@Injectable()
export class ConversationStatusService {
	async onInboundProcessed(
		tx: Prisma.TransactionClient,
		inboundEmailId: string,
		rfqSupplierId: string
	): Promise<void> {
		const email = await tx.inboundEmail.findUnique({
			where: { id: inboundEmailId },
			select: {
				intent: true,
				reviewStatus: true,
				openQuestions: true,
				receivedAt: true,
			},
		});
		if (!email) {
			return;
		}

		const needsReply =
			email.intent === EmailIntent.QUESTION || email.openQuestions.length > 0;

		await tx.inboundEmail.update({
			where: { id: inboundEmailId },
			data: {
				replyState: needsReply ? ReplyState.NEEDS_REPLY : ReplyState.NONE,
			},
		});
		if (email.reviewStatus === QuoteReviewStatus.PENDING) {
			await tx.inboundEmail.updateMany({
				where: {
					matchedRfqSupplierId: rfqSupplierId,
					id: { not: inboundEmailId },
					receivedAt: { lt: email.receivedAt },
					reviewStatus: QuoteReviewStatus.PENDING,
					supersededById: null,
				},
				data: { supersededById: inboundEmailId },
			});
		}

		await this.recompute(tx, rfqSupplierId);
	}

	async recompute(
		tx: Prisma.TransactionClient,
		rfqSupplierId: string
	): Promise<void> {
		const emails = (await tx.inboundEmail.findMany({
			where: { matchedRfqSupplierId: rfqSupplierId },
			select: {
				id: true,
				receivedAt: true,
				reviewStatus: true,
				replyState: true,
				supersededById: true,
				actionTag: true,
			},
			orderBy: { receivedAt: 'asc' },
		})) as InboundRow[];
		if (emails.length === 0) {
			return;
		}

		const lastReply = await tx.outboundEmail.findFirst({
			where: {
				rfqSupplierId,
				status: OutboundEmailStatus.SENT,
				category: { not: OutboundEmailCategory.FORWARD },
			},
			orderBy: { sentAt: 'desc' },
			select: { sentAt: true },
		});
		const lastReplyAt = lastReply?.sentAt ?? null;

		const latestInboundAt = emails.reduce(
			(max, e) => (e.receivedAt > max ? e.receivedAt : max),
			emails[0].receivedAt
		);

		for (const email of emails) {
			if (email.actionTag && TERMINAL_TAGS.has(email.actionTag)) {
				continue;
			}
			const hasLaterInbound = email.receivedAt < latestInboundAt;
			const answered = lastReplyAt !== null && lastReplyAt > email.receivedAt;
			const next = this.computeTag(email, hasLaterInbound, answered);
			if (next !== email.actionTag) {
				await tx.inboundEmail.update({
					where: { id: email.id },
					data: { actionTag: next },
				});
			}
		}
	}

	private computeTag(
		email: InboundRow,
		hasLaterInbound: boolean,
		answered: boolean
	): EmailActionTag {
		const superseded = email.supersededById !== null;

		if (email.reviewStatus === QuoteReviewStatus.PENDING && !superseded) {
			return EmailActionTag.TO_REVIEW;
		}
		if (email.replyState === ReplyState.NEEDS_REPLY) {
			return EmailActionTag.TO_RESPOND;
		}

		if (superseded) {
			return EmailActionTag.RESOLVED;
		}
		if (email.reviewStatus === QuoteReviewStatus.CONFIRMED) {
			return EmailActionTag.REVIEWED;
		}
		if (email.reviewStatus === QuoteReviewStatus.DISCARDED) {
			return EmailActionTag.RESOLVED;
		}
		if (email.replyState === ReplyState.ANSWERED) {
			return hasLaterInbound
				? EmailActionTag.RESOLVED
				: EmailActionTag.AWAITING_SUPPLIER;
		}

		if (hasLaterInbound) {
			return EmailActionTag.RESOLVED;
		}
		if (answered) {
			return EmailActionTag.AWAITING_SUPPLIER;
		}
		return EmailActionTag.INFORMATIONAL;
	}
}
