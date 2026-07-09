import { Injectable, Logger } from '@nestjs/common';
import { type Prisma, ReplyState } from '@repo/db';
import { type ReplyAnalysis, ReplyAnalysisSchema } from '@repo/schemas';
import { LlmService } from 'src/llm/llm.service';
import { htmlToPlainText } from '../utils/email-text.util';

const BODY_SNIPPET = 600;
const REPLY_LIMIT = 4000;

const SYSTEM_PROMPT = `You are the reply-completeness step of a procurement email agent. We (a buyer) just sent ONE reply to a supplier about an RFQ. Several of the supplier's earlier emails are still waiting for an answer from us.

You are given our outgoing reply, and a list of those waiting emails. Each email has an id and the specific questions the supplier asked (some emails may have no itemised questions — judge those from the email context instead).

For every email in the list, decide ONLY from the text of our reply:
- answeredQuestions: the exact question strings (copied verbatim from the ones we gave you for that email) that our reply actually answers.
- fullyAnswered: true only if our reply leaves nothing that email asked unanswered. For an email with no itemised questions, set fullyAnswered true only if the reply clearly responds to what that email was about.

Be strict: if the reply does not actually address a question, do not mark it answered. Never invent question text. Return one entry per email id you were given.`;

type PendingEmail = {
	id: string;
	subject: string | null;
	bodyText: string | null;
	openQuestions: string[];
};

@Injectable()
export class ReplyAnalyzerService {
	private readonly logger = new Logger(ReplyAnalyzerService.name);

	constructor(private readonly llm: LlmService) {}

	async resolveAnsweredQuestions(
		tx: Prisma.TransactionClient,
		rfqSupplierId: string,
		replyBodyHtml: string,
		repliedToEmailId: string
	): Promise<void> {
		const pending = (await tx.inboundEmail.findMany({
			where: {
				matchedRfqSupplierId: rfqSupplierId,
				replyState: ReplyState.NEEDS_REPLY,
			},
			select: {
				id: true,
				subject: true,
				bodyText: true,
				openQuestions: true,
			},
		})) as PendingEmail[];
		if (pending.length === 0) {
			return;
		}

		const replyText = htmlToPlainText(replyBodyHtml, 'html').slice(
			0,
			REPLY_LIMIT
		);
		const analysis = await this.analyze(replyText, pending);

		if (!analysis) {
			await tx.inboundEmail.updateMany({
				where: { id: repliedToEmailId, replyState: ReplyState.NEEDS_REPLY },
				data: { replyState: ReplyState.ANSWERED, openQuestions: [] },
			});
			return;
		}

		const byId = new Map(pending.map((e) => [e.id, e]));
		for (const answer of analysis.answers) {
			const email = byId.get(answer.emailId);
			if (!email) {
				continue;
			}
			await this.applyAnswer(tx, email, answer);
		}
	}

	private async applyAnswer(
		tx: Prisma.TransactionClient,
		email: PendingEmail,
		answer: ReplyAnalysis['answers'][number]
	): Promise<void> {
		const answeredSet = new Set(
			answer.answeredQuestions.map((q) => q.trim().toLowerCase())
		);
		const remaining = email.openQuestions.filter(
			(q) => !answeredSet.has(q.trim().toLowerCase())
		);
		const newlyAnswered = email.openQuestions.filter((q) =>
			answeredSet.has(q.trim().toLowerCase())
		);

		const fully = answer.fullyAnswered || remaining.length === 0;

		await tx.inboundEmail.update({
			where: { id: email.id },
			data: {
				replyState: fully ? ReplyState.ANSWERED : ReplyState.NEEDS_REPLY,
				openQuestions: fully ? [] : remaining,
				answeredQuestions: fully
					? { push: email.openQuestions }
					: { push: newlyAnswered },
			},
		});
	}

	private async analyze(
		replyText: string,
		pending: PendingEmail[]
	): Promise<ReplyAnalysis | null> {
		if (!this.llm.isConfigured) {
			return null;
		}
		try {
			return await this.llm.generateStructured({
				system: SYSTEM_PROMPT,
				prompt: this.buildPrompt(replyText, pending),
				schema: ReplyAnalysisSchema,
			});
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.error(`Reply analysis failed (${detail}) — using fallback.`);
			return null;
		}
	}

	private buildPrompt(replyText: string, pending: PendingEmail[]): string {
		const blocks = pending.map((email) => {
			const questions = email.openQuestions.length
				? email.openQuestions.map((q) => `    - ${q}`).join('\n')
				: '    (no itemised questions — judge from the email context)';
			const context = (email.bodyText ?? '').replace(/\s+/g, ' ').trim();
			return [
				`emailId: ${email.id}`,
				`  subject: ${email.subject ?? '(none)'}`,
				`  supplier questions:`,
				questions,
				`  email context: ${context.slice(0, BODY_SNIPPET)}`,
			].join('\n');
		});
		return [
			'Our outgoing reply:',
			replyText,
			'',
			'Emails still waiting for an answer:',
			blocks.join('\n\n'),
		].join('\n');
	}
}
