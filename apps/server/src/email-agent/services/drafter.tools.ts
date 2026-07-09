import { type ToolSet, tool } from 'ai';
import type { OutlookService } from 'src/outlook/outlook.service';
import type { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { htmlToPlainText } from '../utils/email-text.util';

export function buildDrafterTools(
	prisma: PrismaService,
	outlook: OutlookService
): ToolSet {
	return {
		get_rfq_context: tool({
			description:
				'Get the RFQ, supplier, handler and line items for this RfqSupplier. Use it to turn the missing-field rfqLineIds into product names, to address the supplier contact, and to sign off with the handler name.',
			inputSchema: z.object({
				rfqSupplierId: z.string().describe('RfqSupplier id'),
			}),
			execute: async ({ rfqSupplierId }) => {
				if (!rfqSupplierId) {
					return { found: false };
				}
				const rs = await prisma.rfqSupplier.findUnique({
					where: { id: rfqSupplierId },
					select: {
						supplier: {
							select: {
								name: true,
								contacts: {
									select: { name: true },
									where: { name: { not: null } },
									take: 1,
								},
							},
						},
						rfq: {
							select: {
								rfqNumber: true,
								contactPerson: { select: { name: true } },
								lineItems: {
									select: {
										id: true,
										item: {
											select: { itemName: true, quantity: true, uom: true },
										},
									},
								},
							},
						},
					},
				});
				if (!rs) {
					return { found: false };
				}
				return {
					found: true,
					rfqNumber: rs.rfq.rfqNumber,
					supplierName: rs.supplier.name,
					contactName: rs.supplier.contacts[0]?.name ?? null,
					handlerName: rs.rfq.contactPerson?.name ?? null,
					lines: rs.rfq.lineItems.map((l) => ({
						rfqLineId: l.id,
						itemName: l.item.itemName,
						quantity: l.item.quantity.toString(),
						uom: l.item.uom,
					})),
				};
			},
		}),

		get_thread_history: tool({
			description:
				'Read the full Outlook conversation (all messages, oldest first) so you do not re-ask something already answered earlier in the thread. Use sparingly; it calls Outlook.',
			inputSchema: z.object({
				conversationId: z.string().describe('Outlook conversationId'),
			}),
			execute: async ({ conversationId }) => {
				if (!conversationId) {
					return { messages: [] };
				}
				try {
					const messages =
						await outlook.fetchConversationMessages(conversationId);
					return {
						messages: messages.map((m) => ({
							from: m.from?.emailAddress?.address ?? null,
							receivedAt: m.receivedDateTime,
							subject: m.subject ?? null,
							preview: m.bodyPreview ?? null,
						})),
					};
				} catch (error: unknown) {
					return {
						error: error instanceof Error ? error.message : String(error),
					};
				}
			},
		}),

		get_prior_outbound: tool({
			description:
				'List the emails we already sent this supplier on this RFQ (most recent first) so you do not repeat a clarification we have already asked. Includes drafts not yet sent.',
			inputSchema: z.object({
				rfqSupplierId: z.string().describe('RfqSupplier id'),
			}),
			execute: async ({ rfqSupplierId }) => {
				if (!rfqSupplierId) {
					return { emails: [] };
				}
				const emails = await prisma.outboundEmail.findMany({
					where: { rfqSupplierId },
					orderBy: { createdAt: 'desc' },
					take: 5,
					select: {
						category: true,
						status: true,
						sentAt: true,
						bodyText: true,
					},
				});
				return {
					emails: emails.map((e) => ({
						category: e.category,
						status: e.status,
						sentAt: e.sentAt,
						snippet: htmlToPlainText(e.bodyText, 'html')
							.replace(/\s+/g, ' ')
							.trim(),
					})),
				};
			},
		}),

		submit_draft: tool({
			description:
				'Submit your final reply draft. category is CLARIFICATION when you are asking the supplier to fill missing quote fields, or QUESTION_ANSWER when the reply mainly answers questions the supplier asked. paragraphs is the reply body as plain-text paragraphs (no HTML, no greeting line duplication). reasoning is one sentence on what the draft does.',
			inputSchema: z.object({
				category: z.enum(['CLARIFICATION', 'QUESTION_ANSWER']),
				paragraphs: z
					.array(z.string())
					.describe('Reply body, one string per paragraph'),
				reasoning: z.string().describe('One sentence explaining the draft'),
			}),
			execute: async (input) => input,
		}),
	};
}
