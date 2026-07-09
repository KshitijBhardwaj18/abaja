import { RfqSupplierStatus } from '@repo/db';
import { type ToolSet, tool } from 'ai';
import type { OutlookService } from 'src/outlook/outlook.service';
import type { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';

export const OPEN_STATUSES = {
	notIn: [RfqSupplierStatus.DECLINED, RfqSupplierStatus.LOCKED],
};

const FREE_EMAIL_DOMAINS = new Set([
	'gmail.com',
	'googlemail.com',
	'outlook.com',
	'hotmail.com',
	'live.com',
	'yahoo.com',
	'ymail.com',
	'icloud.com',
	'me.com',
	'aol.com',
	'proton.me',
	'protonmail.com',
]);

export function buildMatcherTools(
	prisma: PrismaService,
	outlook: OutlookService
): ToolSet {
	return {
		find_rfq_supplier_by_thread: tool({
			description:
				'Find the RfqSupplier whose RFQ email thread has this Outlook conversationId. Strongest signal — the supplier replied inside the RFQ thread we started.',
			inputSchema: z.object({
				conversationId: z.string().describe('Outlook conversationId'),
			}),
			execute: async ({ conversationId }) => {
				if (!conversationId) {
					return { found: false };
				}
				const rs = await prisma.rfqSupplier.findFirst({
					where: { emailConversationId: conversationId },
					select: {
						id: true,
						supplierId: true,
						supplier: { select: { name: true } },
						rfq: { select: { rfqNumber: true } },
					},
				});
				return rs
					? {
							found: true,
							rfqSupplierId: rs.id,
							supplierId: rs.supplierId,
							supplierName: rs.supplier.name,
							rfqNumber: rs.rfq.rfqNumber,
						}
					: { found: false };
			},
		}),

		find_rfq_by_number: tool({
			description:
				'Look up an RFQ by its number (format RFQ-{ORG}-{YY}-{MM}-{SEQ}, e.g. RFQ-ALBAHJA-26-06-00001). Extract the number from the subject/body yourself, then verify it here.',
			inputSchema: z.object({
				rfqNumber: z.string().describe('RFQ number to verify'),
			}),
			execute: async ({ rfqNumber }) => {
				if (!rfqNumber) {
					return { found: false };
				}
				const rfq = await prisma.rfq.findFirst({
					where: { rfqNumber: { equals: rfqNumber, mode: 'insensitive' } },
					select: { id: true, rfqNumber: true },
				});
				return rfq
					? { found: true, rfqId: rfq.id, rfqNumber: rfq.rfqNumber }
					: { found: false };
			},
		}),

		find_supplier_by_email: tool({
			description:
				'Resolve a sender address to a known supplier. An exact match (primary email, learned alias, or contact email) is trustworthy. If only the DOMAIN matches a corporate supplier, that is a SUGGESTION to verify — never match on it alone. Free/public domains return nothing.',
			inputSchema: z.object({
				emailAddress: z.string().describe('Sender email address'),
			}),
			execute: async ({ emailAddress }) => {
				const normalized = emailAddress.toLowerCase().trim();
				if (!normalized) {
					return { found: false };
				}

				const exact = await prisma.supplier.findFirst({
					where: {
						OR: [
							{ email: { equals: normalized, mode: 'insensitive' } },
							{ knownEmailAliases: { has: normalized } },
							{
								contacts: {
									some: { email: { equals: normalized, mode: 'insensitive' } },
								},
							},
						],
					},
					select: { id: true, name: true },
				});
				if (exact) {
					return {
						found: true,
						matchType: 'exact',
						supplierId: exact.id,
						supplierName: exact.name,
					};
				}

				const domain = normalized.split('@')[1] ?? '';
				if (!domain || FREE_EMAIL_DOMAINS.has(domain)) {
					return { found: false };
				}
				const byDomain = await prisma.supplier.findMany({
					where: {
						OR: [
							{ email: { endsWith: `@${domain}`, mode: 'insensitive' } },
							{
								contacts: {
									some: {
										email: { endsWith: `@${domain}`, mode: 'insensitive' },
									},
								},
							},
						],
					},
					take: 5,
					select: { id: true, name: true },
				});
				return {
					found: false,
					domainSuggestions: byDomain.map((s) => ({
						supplierId: s.id,
						supplierName: s.name,
					})),
					note: 'Domain-only — a suggestion to verify via thread/ticket, not a basis to match.',
				};
			},
		}),

		list_open_suppliers_for_rfq: tool({
			description:
				'List the suppliers we emailed (and who have not declined/locked) on a given RFQ. Use to pin which supplier on an RFQ a reply belongs to.',
			inputSchema: z.object({ rfqId: z.string().describe('RFQ id') }),
			execute: async ({ rfqId }) => {
				if (!rfqId) {
					return { suppliers: [] };
				}
				const open = await prisma.rfqSupplier.findMany({
					where: {
						rfqId,
						emailSentAt: { not: null },
						selectionStatus: OPEN_STATUSES,
					},
					orderBy: { emailSentAt: 'desc' },
					select: {
						id: true,
						supplierId: true,
						supplier: { select: { name: true } },
					},
				});
				return {
					suppliers: open.map((o) => ({
						rfqSupplierId: o.id,
						supplierId: o.supplierId,
						supplierName: o.supplier.name,
					})),
				};
			},
		}),

		list_open_rfq_suppliers_for_supplier: tool({
			description:
				'List the open RFQs (we emailed; not declined/locked) for a known supplier. If exactly one, a sender-only match is safe; if several, disambiguate with get_rfq_details before matching.',
			inputSchema: z.object({ supplierId: z.string().describe('Supplier id') }),
			execute: async ({ supplierId }) => {
				if (!supplierId) {
					return { rfqs: [] };
				}
				const open = await prisma.rfqSupplier.findMany({
					where: {
						supplierId,
						emailSentAt: { not: null },
						selectionStatus: OPEN_STATUSES,
					},
					orderBy: { emailSentAt: 'desc' },
					select: {
						id: true,
						rfqId: true,
						rfq: { select: { rfqNumber: true } },
					},
				});
				return {
					rfqs: open.map((o) => ({
						rfqSupplierId: o.id,
						rfqId: o.rfqId,
						rfqNumber: o.rfq.rfqNumber,
					})),
				};
			},
		}),

		get_rfq_details: tool({
			description:
				"Get an RFQ's line items (what we asked suppliers to quote). Use to disambiguate when a supplier has several open RFQs - compare the products in the email to each RFQ's items.",
			inputSchema: z.object({ rfqId: z.string().describe('RFQ id') }),
			execute: async ({ rfqId }) => {
				if (!rfqId) {
					return { found: false };
				}
				const rfq = await prisma.rfq.findUnique({
					where: { id: rfqId },
					select: {
						rfqNumber: true,
						rfqDueDate: true,
						lineItems: {
							select: {
								id: true,
								item: {
									select: { itemName: true, quantity: true, uom: true },
								},
							},
						},
					},
				});
				if (!rfq) {
					return { found: false };
				}
				return {
					found: true,
					rfqNumber: rfq.rfqNumber,
					dueDate: rfq.rfqDueDate,
					lines: rfq.lineItems.map((l) => ({
						rfqLineId: l.id,
						itemName: l.item.itemName,
						quantity: l.item.quantity.toString(),
						uom: l.item.uom,
					})),
				};
			},
		}),

		list_linked_emails_for_rfq_supplier: tool({
			description:
				'List earlier inbound emails already linked to this RfqSupplier (most recent first). Use for context on an ongoing back-and-forth.',
			inputSchema: z.object({
				rfqSupplierId: z.string().describe('RfqSupplier id'),
			}),
			execute: async ({ rfqSupplierId }) => {
				if (!rfqSupplierId) {
					return { emails: [] };
				}
				const emails = await prisma.inboundEmail.findMany({
					where: { matchedRfqSupplierId: rfqSupplierId },
					orderBy: { receivedAt: 'desc' },
					take: 10,
					select: {
						id: true,
						fromAddress: true,
						subject: true,
						receivedAt: true,
						intent: true,
						actionTag: true,
					},
				});
				return {
					emails: emails.map((e) => ({
						inboundEmailId: e.id,
						fromAddress: e.fromAddress,
						subject: e.subject,
						receivedAt: e.receivedAt,
						intent: e.intent,
						actionTag: e.actionTag,
					})),
				};
			},
		}),

		get_thread_history: tool({
			description:
				'Read the full Outlook conversation (all messages, oldest first) to see who actually said what — e.g. when a tag is missing or a thread looks forwarded. Use sparingly; it calls Outlook.',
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

		submit_match: tool({
			description:
				'Submit your final decision. rfqSupplierId is the matched RfqSupplier id, or null if you cannot link it safely (goes to human triage). method is THREAD, TICKET, or SENDER (null when unmatched). confidence is 0..1. intent classifies the email regardless of whether it matched.',
			inputSchema: z.object({
				rfqSupplierId: z
					.string()
					.nullable()
					.describe('Matched RfqSupplier id, or null'),
				method: z.enum(['THREAD', 'TICKET', 'SENDER']).nullable(),
				confidence: z.number().min(0).max(1).nullable(),
				intent: z.enum(['QUOTE', 'QUESTION', 'DECLINE', 'OTHER']),
				reasoning: z.string().describe('One sentence explaining the decision'),
			}),
			execute: async (input) => input,
		}),
	};
}
