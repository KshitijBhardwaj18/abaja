import type {
	EmailActionTag,
	EmailIntent,
	EmailMatchMethod,
	InboundEmail,
} from '@repo/db';

export type { EmailActionTag, EmailIntent, EmailMatchMethod };

export type MatcherInput = Pick<
	InboundEmail,
	| 'id'
	| 'conversationId'
	| 'fromAddress'
	| 'fromDomain'
	| 'subject'
	| 'bodyText'
>;

export type MatchResult = {
	rfqSupplierId: string | null;
	method: EmailMatchMethod | null;
	confidence: number | null;
	intent: EmailIntent | null;
	actionTag: EmailActionTag;
	reasoning: string;
};

export type ExtractedQuoteHeader = {
	currency: string | null;
	quoteValidUntil: string | null;
	discountPct: number | null;
	paymentTerms: string | null;
};

export type ExtractedQuoteLine = {
	rfqLineId: string;
	unitPrice: number | null;
	taxPct: number | null;
	leadTimeDays: number | null;
	paymentTerms: string | null;
	confidence: number;
	snippet: string | null;
};

export type MissingQuoteField = {
	rfqLineId: string;
	field: string;
};

export type ExtractionResult = {
	header: ExtractedQuoteHeader;
	lines: ExtractedQuoteLine[];
	missingFields: MissingQuoteField[];
	openQuestions: string[];
};
