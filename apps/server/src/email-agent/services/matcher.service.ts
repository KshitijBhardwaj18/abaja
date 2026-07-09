import { Injectable, Logger } from '@nestjs/common';
import { EmailActionTag, EmailIntent, EmailMatchMethod } from '@repo/db';
import type { MatcherInput, MatchResult } from '@repo/types';
import { LlmService } from 'src/llm/llm.service';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { buildMatcherTools, OPEN_STATUSES } from './matcher.tools';

const TICKET_REF_RE = /RFQ-[A-Z0-9]+-\d{2}-\d{2}-\d{5}-S\d+/i;
const RFQ_NUMBER_RE = /RFQ-[A-Z0-9]+-\d{2}-\d{2}-\d{5}/i;

const BODY_LIMIT = 4000;

const SYSTEM_PROMPT = `You are the matching step of a procurement email agent. We email RFQs to suppliers from a shared mailbox; suppliers reply. Your only job is to link ONE inbound reply to the exact RfqSupplier (a specific supplier on a specific RFQ) it answers — or decide it cannot be linked safely.

Use the tools to look up facts; never guess an id you have not seen from a tool. Work in this priority order and stop as soon as one is satisfied:
1. THREAD — call find_rfq_supplier_by_thread with the email's conversationId. Strongest signal.
2. TICKET — extract our RFQ number from the subject/body and verify it with find_rfq_by_number, then pin the supplier with list_open_suppliers_for_rfq (use find_supplier_by_email to disambiguate when several are open).
3. SENDER — find_supplier_by_email, then list_open_rfq_suppliers_for_supplier. If exactly one is open, match. If several, call get_rfq_details on each and compare its line items to the products in the email to pick the right one; if still unclear, it is ambiguous.

Helper tools (use when needed):
- get_rfq_details — an RFQ's line items, to disambiguate by product.
- get_thread_history — the full Outlook conversation, when the tag/sender is unclear or the thread looks forwarded.
- list_linked_emails_for_rfq_supplier — prior emails on a supplier, for context.

Safety rules:
- Never link to a supplier the sender contradicts: if a thread/ticket points to supplier A but the sender resolves to a DIFFERENT known supplier B, do NOT match — submit rfqSupplierId null.
- find_supplier_by_email may return only domainSuggestions (a corporate-domain hint). NEVER match on a domain suggestion alone — treat it as unverified and prefer triage unless a thread or ticket confirms it.
- If nothing is conclusive, or it is ambiguous, submit rfqSupplierId null (it goes to a human).
- Only use rfqSupplierId values returned by tools.

Also classify the email's intent (independent of whether you could link it). If more than one could apply, use this priority: QUOTE > DECLINE > QUESTION > OTHER.
- QUOTE — the supplier provides ANY quote detail: a price, lead time, payment terms, MOQ, discount, or validity — even partial, and even if they also ask a question in the same email.
- QUESTION — the supplier ONLY asks something / needs clarification and gives no quote detail at all.
- DECLINE — the supplier declines to quote / is not bidding.
- OTHER — anything else (acknowledgements, out-of-office, unrelated).

When done, call submit_match exactly once with your decision, the intent, and a one-sentence reasoning.`;

@Injectable()
export class MatcherService {
	private readonly logger = new Logger(MatcherService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly llm: LlmService,
		private readonly outlook: OutlookService
	) {}

	async match(input: MatcherInput): Promise<MatchResult> {
		if (this.llm.isConfigured) {
			try {
				const agentResult = await this.runAgentMatch(input);
				if (agentResult) {
					return agentResult;
				}
				this.logger.warn(
					'Matcher agent returned no decision — using deterministic fallback.'
				);
			} catch (error: unknown) {
				const detail = error instanceof Error ? error.message : String(error);
				this.logger.error(
					`Matcher agent failed (${detail}) — using deterministic fallback.`
				);
			}
		}
		return this.deterministicMatch(input);
	}

	private async runAgentMatch(
		input: MatcherInput
	): Promise<MatchResult | null> {
		const submitted = await this.llm.runToolAgent({
			system: SYSTEM_PROMPT,
			prompt: this.buildUserText(input),
			tools: buildMatcherTools(this.prisma, this.outlook),
			stopToolName: 'submit_match',
		});
		if (!submitted) {
			return null;
		}
		return this.validateAgentResult(submitted);
	}

	private buildUserText(input: MatcherInput): string {
		const body = (input.bodyText ?? '').slice(0, BODY_LIMIT);
		return [
			`From: ${input.fromAddress}`,
			`ConversationId: ${input.conversationId ?? '(none)'}`,
			`Subject: ${input.subject ?? '(none)'}`,
			'Body:',
			body,
		].join('\n');
	}

	private async validateAgentResult(
		submitted: Record<string, unknown>
	): Promise<MatchResult> {
		const reasoning =
			typeof submitted.reasoning === 'string' && submitted.reasoning.trim()
				? submitted.reasoning.trim()
				: 'Matched by AI agent.';
		const intent = this.normalizeIntent(submitted.intent);

		const rfqSupplierId =
			typeof submitted.rfqSupplierId === 'string' &&
			submitted.rfqSupplierId.trim()
				? submitted.rfqSupplierId.trim()
				: null;

		if (!rfqSupplierId) {
			return this.triage(reasoning, intent);
		}

		const exists = await this.prisma.rfqSupplier.findUnique({
			where: { id: rfqSupplierId },
			select: { id: true },
		});
		if (!exists) {
			return this.triage(
				`Agent returned an unknown RfqSupplier (${rfqSupplierId}) — routed to manual triage. ${reasoning}`,
				intent
			);
		}

		return {
			rfqSupplierId,
			method: this.normalizeMethod(submitted.method),
			confidence: this.normalizeConfidence(submitted.confidence),
			intent,
			actionTag: this.deriveActionTag(true, intent),
			reasoning,
		};
	}

	private normalizeIntent(value: unknown): EmailIntent | null {
		if (
			value === EmailIntent.QUOTE ||
			value === EmailIntent.QUESTION ||
			value === EmailIntent.DECLINE ||
			value === EmailIntent.OTHER
		) {
			return value;
		}
		return null;
	}

	private deriveActionTag(
		matched: boolean,
		intent: EmailIntent | null
	): EmailActionTag {
		if (!matched) {
			return EmailActionTag.TO_RESPOND;
		}
		switch (intent) {
			case EmailIntent.QUOTE:
				return EmailActionTag.TO_REVIEW;
			case EmailIntent.QUESTION:
				return EmailActionTag.TO_RESPOND;
			case EmailIntent.DECLINE:
			case EmailIntent.OTHER:
				return EmailActionTag.INFORMATIONAL;
			default:
				return EmailActionTag.TO_REVIEW;
		}
	}

	private normalizeMethod(value: unknown): EmailMatchMethod | null {
		if (
			value === EmailMatchMethod.THREAD ||
			value === EmailMatchMethod.TICKET ||
			value === EmailMatchMethod.SENDER
		) {
			return value;
		}
		return null;
	}

	private normalizeConfidence(value: unknown): number | null {
		if (typeof value !== 'number' || Number.isNaN(value)) {
			return null;
		}
		const clamped = Math.min(1, Math.max(0, value));
		return Math.round(clamped * 1000) / 1000;
	}

	private async deterministicMatch(input: MatcherInput): Promise<MatchResult> {
		const senderSupplierId = await this.resolveSenderSupplierId(
			input.fromAddress
		);

		return (
			(await this.matchByThread(input, senderSupplierId)) ??
			(await this.matchByTicket(input, senderSupplierId)) ??
			(await this.matchBySender(senderSupplierId)) ??
			this.triage('No thread, ticket, or sender match — needs manual linking.')
		);
	}

	/** 1. THREAD — supplier replied in the RFQ's Outlook conversation. */
	private async matchByThread(
		input: MatcherInput,
		senderSupplierId: string | null
	): Promise<MatchResult | null> {
		if (!input.conversationId) {
			return null;
		}

		const rs = await this.prisma.rfqSupplier.findFirst({
			where: { emailConversationId: input.conversationId },
			select: { id: true, supplierId: true },
		});
		if (!rs) {
			return null;
		}

		if (this.senderConflicts(senderSupplierId, rs.supplierId)) {
			return this.conflict('THREAD', rs.supplierId, senderSupplierId);
		}

		return {
			rfqSupplierId: rs.id,
			method: EmailMatchMethod.THREAD,
			confidence: 0.98,
			intent: null,
			actionTag: EmailActionTag.TO_REVIEW,
			reasoning: 'Matched by Outlook conversation thread of the RFQ.',
		};
	}

	private async matchByTicket(
		input: MatcherInput,
		senderSupplierId: string | null
	): Promise<MatchResult | null> {
		const haystack = `${input.subject ?? ''}\n${input.bodyText ?? ''}`;

		const ticketRef = TICKET_REF_RE.exec(haystack)?.[0]?.toUpperCase();
		if (ticketRef) {
			const rs = await this.prisma.rfqSupplier.findFirst({
				where: { ticketRef: { equals: ticketRef, mode: 'insensitive' } },
				select: { id: true, supplierId: true },
			});
			if (rs) {
				if (this.senderConflicts(senderSupplierId, rs.supplierId)) {
					return this.conflict('TICKET', rs.supplierId, senderSupplierId);
				}
				return {
					rfqSupplierId: rs.id,
					method: EmailMatchMethod.TICKET,
					confidence: 0.95,
					intent: null,
					actionTag: EmailActionTag.TO_REVIEW,
					reasoning: `Matched by ticket ref ${ticketRef}.`,
				};
			}
		}

		const rfqNumber = RFQ_NUMBER_RE.exec(haystack)?.[0]?.toUpperCase();
		if (!rfqNumber) {
			return null;
		}

		const rfq = await this.prisma.rfq.findFirst({
			where: { rfqNumber: { equals: rfqNumber, mode: 'insensitive' } },
			select: { id: true },
		});
		if (!rfq) {
			return null;
		}

		const open = await this.openRfqSuppliers({ rfqId: rfq.id });
		if (open.length === 0) {
			return null;
		}

		if (senderSupplierId) {
			const bySender = open.find((s) => s.supplierId === senderSupplierId);
			if (bySender) {
				return {
					rfqSupplierId: bySender.id,
					method: EmailMatchMethod.TICKET,
					confidence: 0.95,
					intent: null,
					actionTag: EmailActionTag.TO_REVIEW,
					reasoning: `Matched by RFQ number ${rfqNumber} confirmed by sender.`,
				};
			}
			return this.triage(
				`RFQ number ${rfqNumber} found, but the sender is a known supplier not invited to it. Manual triage.`
			);
		}

		if (open.length === 1) {
			return {
				rfqSupplierId: open[0].id,
				method: EmailMatchMethod.TICKET,
				confidence: 0.8,
				intent: null,
				actionTag: EmailActionTag.TO_REVIEW,
				reasoning: `Matched by RFQ number ${rfqNumber}; single open supplier on the RFQ (sender unrecognized).`,
			};
		}

		return this.triage(
			`RFQ number ${rfqNumber} found, but ${open.length} suppliers are open on it and the sender is unrecognized. Manual triage.`
		);
	}

	private async matchBySender(
		senderSupplierId: string | null
	): Promise<MatchResult | null> {
		if (!senderSupplierId) {
			return null;
		}

		const open = await this.openRfqSuppliers({ supplierId: senderSupplierId });
		if (open.length === 0) {
			return null;
		}
		if (open.length === 1) {
			return {
				rfqSupplierId: open[0].id,
				method: EmailMatchMethod.SENDER,
				confidence: 0.75,
				intent: null,
				actionTag: EmailActionTag.TO_REVIEW,
				reasoning: "Matched by sender to the supplier's single open RFQ.",
			};
		}

		return this.triage(
			`Sender is a known supplier with ${open.length} open RFQs — ambiguous. Manual triage.`
		);
	}

	private async resolveSenderSupplierId(
		fromAddress: string
	): Promise<string | null> {
		if (!fromAddress) {
			return null;
		}
		const supplier = await this.prisma.supplier.findFirst({
			where: {
				OR: [
					{ email: { equals: fromAddress, mode: 'insensitive' } },
					{ knownEmailAliases: { has: fromAddress } },
					{
						contacts: {
							some: { email: { equals: fromAddress, mode: 'insensitive' } },
						},
					},
				],
			},
			select: { id: true },
		});
		return supplier?.id ?? null;
	}

	private openRfqSuppliers(where: {
		rfqId?: string;
		supplierId?: string;
	}): Promise<{ id: string; supplierId: string }[]> {
		return this.prisma.rfqSupplier.findMany({
			where: {
				...where,
				emailSentAt: { not: null },
				selectionStatus: OPEN_STATUSES,
			},
			orderBy: { emailSentAt: 'desc' },
			select: { id: true, supplierId: true },
		});
	}

	private senderConflicts(
		senderSupplierId: string | null,
		matchedSupplierId: string
	): boolean {
		return senderSupplierId !== null && senderSupplierId !== matchedSupplierId;
	}

	private conflict(
		method: EmailMatchMethod,
		matchedSupplierId: string,
		senderSupplierId: string | null
	): MatchResult {
		return this.triage(
			`${method} matched supplier ${matchedSupplierId} but the sender is a different known supplier ${senderSupplierId}. Blocked — manual triage.`
		);
	}

	private triage(
		reasoning: string,
		intent: EmailIntent | null = null
	): MatchResult {
		return {
			rfqSupplierId: null,
			method: null,
			confidence: null,
			intent,
			actionTag: this.deriveActionTag(false, intent),
			reasoning,
		};
	}
}
