import { Injectable, Logger } from '@nestjs/common';
import {
	EmailAgentAction,
	OutboundEmailCategory,
	OutboundEmailStatus,
	type Prisma,
} from '@repo/db';
import type { ExtractionResult, MatcherInput } from '@repo/types';
import { LlmService } from 'src/llm/llm.service';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { buildDrafterTools } from './drafter.tools';

const FIELD_LABELS: Record<string, string> = {
	unitPrice: 'the unit price',
	leadTimeDays: 'the delivery lead time',
	paymentTerms: 'the payment terms',
	currency: 'the quote currency',
};

const SYSTEM_PROMPT = `You draft ONE reply, on behalf of a buyer, to a supplier who emailed us about a request for quotation (RFQ). The supplier may have sent a quote (we already pulled the numbers and know which fields are still missing) and/or asked us questions.

Your job: write a short, professional reply that (1) asks the supplier to fill in any missing quote fields, and (2) answers the questions they asked, where it is safe to do so.

Use the tools before writing:
- get_rfq_context — turn the missing-field rfqLineIds into product names, get the supplier contact to greet, and the handler name to sign off with.
- get_thread_history — read the conversation to understand what the supplier is asking and avoid re-asking something already answered.
- get_prior_outbound — check what we have already asked this supplier so you do not repeat a clarification.

Some questions may only appear in the supplier's email body (not in an itemised list) — read the body and address them.

Hard rules:
- Only state facts you can support from the tools (RFQ context, thread history, prior emails) or that the supplier themselves stated. Do not rely on outside or assumed knowledge.
- NEVER invent prices, dates, quantities, discounts, or commitments. For any question you cannot answer from that context, do NOT guess — briefly acknowledge it and insert a bracketed placeholder saying exactly what the buyer must fill in, e.g. "[please confirm the lead time we can commit to]". A short placeholder is always better than a long, uncertain answer.
- Ask only for fields that are actually missing. Reference each item by its product name.
- Keep it concise and courteous: a greeting, the substance, a brief close, and a sign-off with the handler name (or "Procurement Team" if unknown).
- Write plain-text paragraphs (no HTML, no markdown, no subject line).

When done, call submit_draft exactly once with the category (CLARIFICATION if you are mainly asking for missing quote fields, QUESTION_ANSWER if you are mainly answering the supplier's questions), the paragraphs, and a one-sentence reasoning.`;

export type DraftResult = {
	category: OutboundEmailCategory;
	paragraphs: string[];
	reasoning: string;
};

export type DrafterInput = {
	email: MatcherInput;
	rfqSupplierId: string;
	extraction: ExtractionResult | null;
};

@Injectable()
export class DrafterService {
	private readonly logger = new Logger(DrafterService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly llm: LlmService,
		private readonly outlook: OutlookService
	) {}

	async build(input: DrafterInput): Promise<DraftResult | null> {
		if (!this.llm.isConfigured) {
			return null;
		}
		try {
			return await this.runAgentDraft(input);
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.error(`Drafter agent failed (${detail}) — no draft created.`);
			return null;
		}
	}

	async persist(
		tx: Prisma.TransactionClient,
		inboundEmailId: string,
		rfqSupplierId: string,
		draft: DraftResult
	): Promise<void> {
		const outbound = await tx.outboundEmail.create({
			data: {
				rfqSupplierId,
				inboundEmailId,
				category: draft.category,
				status: OutboundEmailStatus.DRAFT,
				bodyText: this.toHtml(draft.paragraphs),
				aiReasoning: draft.reasoning,
			},
		});

		await tx.emailAgentLog.create({
			data: {
				action: EmailAgentAction.REPLY_DRAFTED,
				description: `Drafted ${draft.category} reply (${draft.paragraphs.length} paragraph(s)).`,
				inboundEmailId,
				rfqSupplierId,
				outboundEmailId: outbound.id,
				metadata: { category: draft.category },
			},
		});
	}

	private async runAgentDraft(
		input: DrafterInput
	): Promise<DraftResult | null> {
		const submitted = await this.llm.runToolAgent({
			system: SYSTEM_PROMPT,
			prompt: this.buildUserText(input),
			tools: buildDrafterTools(this.prisma, this.outlook),
			stopToolName: 'submit_draft',
		});
		if (!submitted) {
			return null;
		}
		return this.validateAgentResult(submitted, input);
	}

	private validateAgentResult(
		submitted: Record<string, unknown>,
		input: DrafterInput
	): DraftResult | null {
		const paragraphs = Array.isArray(submitted.paragraphs)
			? submitted.paragraphs
					.filter((p): p is string => typeof p === 'string')
					.map((p) => p.trim())
					.filter((p) => p.length > 0)
			: [];
		if (paragraphs.length === 0) {
			return null;
		}

		const reasoning =
			typeof submitted.reasoning === 'string' && submitted.reasoning.trim()
				? submitted.reasoning.trim()
				: 'AI-drafted supplier reply.';

		return {
			category: this.normalizeCategory(submitted.category, input),
			paragraphs,
			reasoning,
		};
	}

	private normalizeCategory(
		value: unknown,
		input: DrafterInput
	): OutboundEmailCategory {
		if (value === OutboundEmailCategory.QUESTION_ANSWER) {
			return OutboundEmailCategory.QUESTION_ANSWER;
		}
		if (value === OutboundEmailCategory.CLARIFICATION) {
			return OutboundEmailCategory.CLARIFICATION;
		}
		return this.defaultCategory(input);
	}

	private defaultCategory(input: DrafterInput): OutboundEmailCategory {
		return input.extraction && input.extraction.missingFields.length > 0
			? OutboundEmailCategory.CLARIFICATION
			: OutboundEmailCategory.QUESTION_ANSWER;
	}

	private buildUserText(input: DrafterInput): string {
		const { email, rfqSupplierId, extraction } = input;
		const missing = extraction?.missingFields.length
			? extraction.missingFields
					.map(
						(m) =>
							`- rfqLineId=${m.rfqLineId}: ${FIELD_LABELS[m.field] ?? m.field}`
					)
					.join('\n')
			: '(no missing quote fields)';
		const questions = extraction?.openQuestions.length
			? extraction.openQuestions.map((q) => `- ${q}`).join('\n')
			: '(none itemised — read the email body below and answer any questions the supplier asked)';
		return [
			`rfqSupplierId: ${rfqSupplierId}`,
			`conversationId: ${email.conversationId ?? '(none)'}`,
			`Supplier: ${email.fromAddress}`,
			`Subject: ${email.subject ?? '(none)'}`,
			'',
			'Missing quote fields to ask for (use get_rfq_context to name the items):',
			missing,
			'',
			'Questions the supplier asked us:',
			questions,
			'',
			"The supplier's email body:",
			email.bodyText ?? '',
		].join('\n');
	}

	private toHtml(paragraphs: string[]): string {
		return paragraphs
			.map((p) => `<p>${this.escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
			.join('');
	}

	private escapeHtml(input: string): string {
		return input
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
	}
}
