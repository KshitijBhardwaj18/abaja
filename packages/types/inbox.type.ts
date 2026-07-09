import type {
	EmailActionTag,
	EmailIntent,
	InboundEmail,
	OutboundEmail,
	QuoteReviewStatus,
} from '@repo/db';
import type { ExtractedQuoteLine, MissingQuoteField } from './email-agent.type';

export type { EmailActionTag, EmailIntent, QuoteReviewStatus };

export type InboxDraft = Pick<
	OutboundEmail,
	'id' | 'bodyText' | 'category' | 'aiReasoning'
>;

export const INBOX_TAGS = [
	'ALL',
	'NEEDS_REPLY',
	'TO_REVIEW',
	'DRAFT_READY',
	'WAITING_ON_SUPPLIER',
	'FYI',
	'REVIEWED',
	'RESOLVED',
	'UNCATEGORIZED',
	'IGNORED',
] as const;

export type InboxTag = (typeof INBOX_TAGS)[number];

export type InboxCounts = Record<InboxTag, number>;

export type InboxListItem = Pick<
	InboundEmail,
	'id' | 'fromAddress' | 'subject' | 'receivedAt' | 'hasAttachments' | 'isRead'
> & {
	supplierName: string | null;
	rfqNumber: string | null;
	snippet: string;
	hasCc: boolean;
	tag: Exclude<InboxTag, 'ALL'>;
};

export type InboxListResponse = {
	data: InboxListItem[];
	totalCount: number;
	page: number;
	limit: number;
	counts: InboxCounts;
};

export type InboxAttachment = {
	id: string;
	fileName: string;
	contentType: string;
	sizeBytes: number;
};

export type InboxThreadMessage = {
	id: string;
	fromName: string | null;
	fromAddress: string | null;
	toRecipients: string[];
	subject: string | null;
	receivedDateTime: string;
	preview: string;
	bodyText: string;
	hasAttachments: boolean;
	isOutbound: boolean;
};

export type InboxDetail = Pick<
	InboundEmail,
	| 'id'
	| 'fromAddress'
	| 'toRecipients'
	| 'ccRecipients'
	| 'subject'
	| 'bodyText'
	| 'receivedAt'
	| 'hasAttachments'
	| 'intent'
	| 'actionTag'
	| 'reviewStatus'
	| 'aiReasoning'
	| 'openQuestions'
	| 'isRead'
> & {
	tag: Exclude<InboxTag, 'ALL'>;
	outlookMessageId: string | null;
	mailboxAddress: string;
	matchConfidence: number | null;
	itemsSummary: string | null;
	position: {
		index: number;
		total: number;
		prevId: string | null;
		nextId: string | null;
	};
	rfq: { id: string; rfqNumber: string; requisitionId: string } | null;
	supplier: {
		rfqSupplierId: string;
		id: string;
		name: string;
		email: string | null;
	} | null;
	handlerName: string | null;
	attachments: InboxAttachment[];
	thread: InboxThreadMessage[];
	sentReplies: InboxThreadMessage[];
	lineEvidence: ExtractedQuoteLine[];
	missingFields: MissingQuoteField[];
	draft: InboxDraft | null;
};

export type SentListItem = {
	id: string;
	inboundEmailId: string | null;
	toAddress: string | null;
	supplierName: string | null;
	rfqNumber: string | null;
	snippet: string;
	sentAt: string | null;
	tag: string;
};

export type SentDetail = {
	id: string;
	inboundEmailId: string | null;
	subject: string | null;
	bodyText: string;
	fromAddress: string;
	toAddress: string | null;
	supplierName: string | null;
	sentAt: string | null;
	rfq: { rfqNumber: string; requisitionId: string } | null;
	supplier: { id: string; name: string } | null;
	position: {
		index: number;
		total: number;
		prevId: string | null;
		nextId: string | null;
	};
};

export type SentListResponse = {
	data: SentListItem[];
	totalCount: number;
	page: number;
	limit: number;
};

export type InboxHandler = {
	id: string;
	name: string;
};

export type InboxRfqOption = {
	id: string;
	rfqNumber: string;
};

export type InboxRfqSupplierOption = {
	rfqSupplierId: string;
	supplierName: string;
};

export type UpdateInboxPayload = {
	actionTag?: EmailActionTag;
	reviewStatus?: QuoteReviewStatus;
	matchedRfqSupplierId?: string | null;
	isRead?: boolean;
};

export type ReplyMode = 'reply' | 'replyAll' | 'forward';

export type ReplyPayload = {
	mode?: ReplyMode;
	to?: string[];
	cc?: string[];
	subject: string;
	body: string;
};
