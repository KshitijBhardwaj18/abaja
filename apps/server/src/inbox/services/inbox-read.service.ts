import { Injectable, NotFoundException } from '@nestjs/common';
import { OutboundEmailStatus, Prisma, UserStatus, UserType } from '@repo/db';
import type {
	ExtractedQuoteLine,
	InboxCounts,
	InboxDetail,
	InboxDraft,
	InboxHandler,
	InboxListItem,
	InboxListResponse,
	InboxRfqOption,
	InboxRfqSupplierOption,
	InboxThreadMessage,
	MissingQuoteField,
	SentDetail,
	SentListItem,
	SentListResponse,
} from '@repo/types';
import { INBOX_TAGS } from '@repo/types';
import { S3Service } from 'src/aws/services/s3.service';
import { htmlToPlainText } from 'src/email-agent/utils/email-text.util';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { InboxQueryDto } from '../dto/inbox-query.dto';
import {
	type DerivableTag,
	deriveTag,
	exclusiveTagWhere,
	INBOX_CHIP_ORDER,
} from './inbox-tags';

const SNIPPET_LENGTH = 140;

const HANDLER_DESIGNATION = 'PROCUREMENT_HANDLER';

const MATCHED_INCLUDE = {
	matchedRfqSupplier: {
		select: {
			id: true,
			supplier: { select: { id: true, name: true, email: true } },
			rfq: {
				select: {
					id: true,
					rfqNumber: true,
					contactPerson: { select: { name: true } },
				},
			},
		},
	},
} satisfies Prisma.InboundEmailInclude;

@Injectable()
export class InboxReadService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly outlook: OutlookService,
		private readonly s3: S3Service
	) {}

	async getInbox(query: InboxQueryDto): Promise<InboxListResponse> {
		const { page, pageSize, skip } = this.paginate(query);
		const base = this.baseWhere(query);
		const draftReadyIds = await this.loadDraftReadyIds();

		const where = this.buildListWhere(query, draftReadyIds);
		const draftReadySet = new Set(draftReadyIds);

		const [rows, totalCount, counts] = await Promise.all([
			this.prisma.inboundEmail.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { receivedAt: 'desc' },
				include: MATCHED_INCLUDE,
			}),
			this.prisma.inboundEmail.count({ where }),
			this.loadCounts(base, draftReadyIds),
		]);

		const data: InboxListItem[] = rows.map((row) => ({
			id: row.id,
			fromAddress: row.fromAddress,
			subject: row.subject,
			receivedAt: row.receivedAt,
			hasAttachments: row.hasAttachments,
			isRead: row.isRead,
			supplierName: row.matchedRfqSupplier?.supplier.name ?? null,
			rfqNumber: row.matchedRfqSupplier?.rfq.rfqNumber ?? null,
			snippet: this.snippet(row.bodyText),
			hasCc: row.ccRecipients.length > 0,
			tag: deriveTag(row, draftReadySet),
		}));

		return { data, totalCount, page, limit: pageSize, counts };
	}

	private sentWhere(query: InboxQueryDto): Prisma.OutboundEmailWhereInput {
		const where: Prisma.OutboundEmailWhereInput = {
			status: OutboundEmailStatus.SENT,
		};
		if (query.search) {
			where.OR = [
				{ bodyText: { contains: query.search, mode: 'insensitive' } },
				{
					rfqSupplier: {
						supplier: { name: { contains: query.search, mode: 'insensitive' } },
					},
				},
				{
					rfqSupplier: {
						rfq: { rfqNumber: { contains: query.search, mode: 'insensitive' } },
					},
				},
			];
		}
		const matched = this.matchedFilter(query);
		if (matched) {
			where.rfqSupplier = matched;
		}
		if (query.dateFrom || query.dateTo) {
			where.sentAt = this.dateRange(query);
		}
		return where;
	}

	async getSent(query: InboxQueryDto): Promise<SentListResponse> {
		const { page, pageSize, skip } = this.paginate(query);
		const where = this.sentWhere(query);

		const [rows, totalCount] = await Promise.all([
			this.prisma.outboundEmail.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { sentAt: 'desc' },
				include: {
					rfqSupplier: {
						select: {
							supplier: { select: { name: true, email: true } },
							rfq: { select: { rfqNumber: true } },
						},
					},
				},
			}),
			this.prisma.outboundEmail.count({ where }),
		]);

		const data: SentListItem[] = rows.map((row) => ({
			id: row.id,
			inboundEmailId: row.inboundEmailId,
			toAddress: row.rfqSupplier.supplier.email,
			supplierName: row.rfqSupplier.supplier.name,
			rfqNumber: row.rfqSupplier.rfq.rfqNumber ?? null,
			snippet: this.snippet(
				this.decodeEntities(htmlToPlainText(row.bodyText, 'html'))
			),
			sentAt: row.sentAt ? row.sentAt.toISOString() : null,
			tag: row.category,
		}));

		return { data, totalCount, page, limit: pageSize };
	}

	async getSentDetail(id: string, query: InboxQueryDto): Promise<SentDetail> {
		const row = await this.prisma.outboundEmail.findFirst({
			where: { id, status: OutboundEmailStatus.SENT },
			include: {
				rfqSupplier: {
					select: {
						supplier: { select: { id: true, name: true, email: true } },
						rfq: {
							select: { id: true, rfqNumber: true, requisitionId: true },
						},
					},
				},
			},
		});
		if (!row) {
			throw new NotFoundException('Sent email not found');
		}

		// Subject comes from the inbound email this replied to.
		let subject: string | null = null;
		if (row.inboundEmailId) {
			const inbound = await this.prisma.inboundEmail.findUnique({
				where: { id: row.inboundEmailId },
				select: { subject: true },
			});
			subject = inbound?.subject ?? null;
		}

		const position = await this.loadSentPosition(row, query);

		return {
			id: row.id,
			inboundEmailId: row.inboundEmailId,
			subject,
			bodyText: this.decodeEntities(htmlToPlainText(row.bodyText, 'html')),
			fromAddress: this.outlook.mailboxAddress,
			toAddress: row.rfqSupplier.supplier.email,
			supplierName: row.rfqSupplier.supplier.name,
			sentAt: row.sentAt ? row.sentAt.toISOString() : null,
			rfq: row.rfqSupplier.rfq
				? {
						rfqNumber: row.rfqSupplier.rfq.rfqNumber,
						requisitionId: row.rfqSupplier.rfq.requisitionId,
					}
				: null,
			supplier: {
				id: row.rfqSupplier.supplier.id,
				name: row.rfqSupplier.supplier.name,
			},
			position,
		};
	}

	private async loadSentPosition(
		current: { id: string; sentAt: Date | null },
		query: InboxQueryDto
	): Promise<{
		index: number;
		total: number;
		prevId: string | null;
		nextId: string | null;
	}> {
		const scope = this.sentWhere(query);
		const sentAt = current.sentAt ?? new Date(0);
		const newer: Prisma.OutboundEmailWhereInput = {
			AND: [
				scope,
				{
					OR: [{ sentAt: { gt: sentAt } }, { sentAt, id: { gt: current.id } }],
				},
			],
		};
		const older: Prisma.OutboundEmailWhereInput = {
			AND: [
				scope,
				{
					OR: [{ sentAt: { lt: sentAt } }, { sentAt, id: { lt: current.id } }],
				},
			],
		};
		const [ahead, total, newerRow, olderRow] = await Promise.all([
			this.prisma.outboundEmail.count({ where: newer }),
			this.prisma.outboundEmail.count({ where: scope }),
			this.prisma.outboundEmail.findFirst({
				where: newer,
				orderBy: [{ sentAt: 'asc' }, { id: 'asc' }],
				select: { id: true },
			}),
			this.prisma.outboundEmail.findFirst({
				where: older,
				orderBy: [{ sentAt: 'desc' }, { id: 'desc' }],
				select: { id: true },
			}),
		]);
		return {
			index: ahead,
			total,
			prevId: newerRow?.id ?? null,
			nextId: olderRow?.id ?? null,
		};
	}

	async getRfqOptions(search?: string): Promise<InboxRfqOption[]> {
		return this.prisma.rfq.findMany({
			where: search
				? { rfqNumber: { contains: search, mode: 'insensitive' } }
				: {},
			select: { id: true, rfqNumber: true },
			orderBy: { rfqIssuedDate: 'desc' },
			take: 20,
		});
	}

	async getRfqSupplierOptions(
		rfqId: string
	): Promise<InboxRfqSupplierOption[]> {
		const rows = await this.prisma.rfqSupplier.findMany({
			where: { rfqId },
			select: { id: true, supplier: { select: { name: true } } },
			orderBy: { supplier: { name: 'asc' } },
		});
		return rows.map((r) => ({
			rfqSupplierId: r.id,
			supplierName: r.supplier.name,
		}));
	}

	async getHandlers(): Promise<InboxHandler[]> {
		const [owners, handlers] = await Promise.all([
			this.prisma.rfq.findMany({
				where: { contactPersonId: { not: null } },
				select: { contactPerson: { select: { id: true, name: true } } },
				distinct: ['contactPersonId'],
			}),
			this.prisma.user.findMany({
				where: {
					status: UserStatus.ACTIVE,
					userType: UserType.STAFF,
					designation: { name: HANDLER_DESIGNATION },
				},
				select: { id: true, name: true },
			}),
		]);

		const byId = new Map<string, InboxHandler>();
		for (const o of owners) {
			if (o.contactPerson) byId.set(o.contactPerson.id, o.contactPerson);
		}
		for (const u of handlers) byId.set(u.id, u);

		return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
	}

	async getDetail(id: string, query: InboxQueryDto): Promise<InboxDetail> {
		const email = await this.prisma.inboundEmail.findUnique({
			where: { id },
			include: {
				matchedRfqSupplier: {
					select: {
						id: true,
						supplier: { select: { id: true, name: true, email: true } },
						rfq: {
							select: {
								id: true,
								rfqNumber: true,
								requisitionId: true,
								contactPerson: { select: { name: true } },
								lineItems: {
									select: {
										item: {
											select: { itemName: true, quantity: true, uom: true },
										},
									},
								},
							},
						},
					},
				},
				attachments: {
					select: {
						id: true,
						fileName: true,
						contentType: true,
						sizeBytes: true,
					},
					orderBy: { createdAt: 'asc' },
				},
			},
		});
		if (!email) {
			throw new NotFoundException('Email not found');
		}

		const draftReadyIdList = await this.loadDraftReadyIds();
		const draftReadyIds = new Set(draftReadyIdList);
		const scope = this.buildListWhere(query, draftReadyIdList);
		const position = await this.loadPosition(email.id, email.receivedAt, scope);
		const thread = await this.loadThread(email.conversationId);
		const matched = email.matchedRfqSupplier;
		const sentReplies = await this.loadSentReplies(
			email.id,
			matched?.supplier.email ?? null
		);
		const draft = await this.loadDraft(email.id);

		return {
			id: email.id,
			fromAddress: email.fromAddress,
			toRecipients: email.toRecipients,
			ccRecipients: email.ccRecipients,
			subject: email.subject,
			bodyText: email.bodyText,
			receivedAt: email.receivedAt,
			hasAttachments: email.hasAttachments,
			isRead: email.isRead,
			intent: email.intent,
			actionTag: email.actionTag,
			reviewStatus: email.reviewStatus,
			aiReasoning: email.aiReasoning,
			openQuestions: email.openQuestions,
			outlookMessageId: email.outlookMessageId,
			mailboxAddress: this.outlook.mailboxAddress,
			tag: deriveTag(email, draftReadyIds),
			matchConfidence: email.matchConfidence
				? Number(email.matchConfidence)
				: null,
			itemsSummary: this.itemsSummary(matched?.rfq.lineItems ?? []),
			position,
			rfq: matched
				? {
						id: matched.rfq.id,
						rfqNumber: matched.rfq.rfqNumber,
						requisitionId: matched.rfq.requisitionId,
					}
				: null,
			supplier: matched
				? {
						rfqSupplierId: matched.id,
						id: matched.supplier.id,
						name: matched.supplier.name,
						email: matched.supplier.email,
					}
				: null,
			handlerName: matched?.rfq.contactPerson?.name ?? null,
			attachments: email.attachments,
			thread,
			sentReplies,
			lineEvidence: this.asJsonArray<ExtractedQuoteLine>(email.lineEvidence),
			missingFields: this.asJsonArray<MissingQuoteField>(email.missingFields),
			draft,
		};
	}

	private async loadDraft(inboundEmailId: string): Promise<InboxDraft | null> {
		return this.prisma.outboundEmail.findFirst({
			where: {
				inboundEmailId,
				status: OutboundEmailStatus.DRAFT,
			},
			orderBy: { createdAt: 'desc' },
			select: {
				id: true,
				bodyText: true,
				category: true,
				aiReasoning: true,
			},
		});
	}

	private async loadSentReplies(
		inboundEmailId: string,
		supplierEmail: string | null
	): Promise<InboxThreadMessage[]> {
		const rows = await this.prisma.outboundEmail.findMany({
			where: { inboundEmailId, status: OutboundEmailStatus.SENT },
			orderBy: { sentAt: 'asc' },
			select: { id: true, bodyText: true, sentAt: true },
		});
		return rows.map((r) => ({
			id: r.id,
			fromName: 'You',
			fromAddress: this.outlook.mailboxAddress,
			toRecipients: supplierEmail ? [supplierEmail] : [],
			subject: null,
			receivedDateTime: (r.sentAt ?? new Date()).toISOString(),
			preview: '',
			bodyText: htmlToPlainText(r.bodyText, 'html'),
			hasAttachments: false,
			isOutbound: true,
		}));
	}

	async getAttachment(
		id: string,
		attachmentId: string
	): Promise<{ buffer: Buffer; contentType: string; fileName: string }> {
		const attachment = await this.prisma.inboundEmailAttachment.findFirst({
			where: { id: attachmentId, inboundEmailId: id },
			select: { fileName: true, contentType: true, storageKey: true },
		});
		if (!attachment) {
			throw new NotFoundException('Attachment not found');
		}
		const buffer = await this.s3.getBuffer(attachment.storageKey);
		return {
			buffer,
			contentType: attachment.contentType,
			fileName: attachment.fileName,
		};
	}

	private buildListWhere(
		query: InboxQueryDto,
		draftReadyIds: string[]
	): Prisma.InboundEmailWhereInput {
		const base = this.baseWhere(query);
		if (query.tag && query.tag !== 'ALL') {
			return {
				AND: [
					base,
					exclusiveTagWhere(query.tag as DerivableTag, draftReadyIds),
				],
			};
		}
		return base;
	}

	private paginate(query: InboxQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 15)
		);
		return { page, pageSize, skip: (page - 1) * pageSize };
	}

	private baseWhere(query: InboxQueryDto): Prisma.InboundEmailWhereInput {
		const where: Prisma.InboundEmailWhereInput = {};
		if (query.search) {
			where.OR = [
				{ subject: { contains: query.search, mode: 'insensitive' } },
				{ fromAddress: { contains: query.search, mode: 'insensitive' } },
				{ bodyText: { contains: query.search, mode: 'insensitive' } },
				{
					matchedRfqSupplier: {
						supplier: { name: { contains: query.search, mode: 'insensitive' } },
					},
				},
				{
					matchedRfqSupplier: {
						rfq: { rfqNumber: { contains: query.search, mode: 'insensitive' } },
					},
				},
			];
		}
		const matched = this.matchedFilter(query);
		if (matched) {
			where.matchedRfqSupplier = matched;
		}
		if (query.dateFrom || query.dateTo) {
			where.receivedAt = this.dateRange(query);
		}
		return where;
	}

	private matchedFilter(
		query: InboxQueryDto
	): Prisma.RfqSupplierWhereInput | null {
		const matched: Prisma.RfqSupplierWhereInput = {};
		if (query.supplierIds?.length) {
			matched.supplierId = { in: query.supplierIds };
		}
		const rfqFilter: Prisma.RfqWhereInput = {};
		if (query.handlerIds?.length) {
			rfqFilter.contactPersonId = { in: query.handlerIds };
		}
		if (query.requisitionId) {
			rfqFilter.requisitionId = query.requisitionId;
		}
		if (Object.keys(rfqFilter).length > 0) {
			matched.rfq = rfqFilter;
		}
		return Object.keys(matched).length > 0 ? matched : null;
	}

	private dateRange(query: InboxQueryDto): Prisma.DateTimeFilter {
		const range: Prisma.DateTimeFilter = {};
		if (query.dateFrom) range.gte = new Date(query.dateFrom);
		if (query.dateTo) range.lte = new Date(query.dateTo);
		return range;
	}

	private async loadDraftReadyIds(): Promise<string[]> {
		const rows = await this.prisma.outboundEmail.findMany({
			where: {
				status: OutboundEmailStatus.DRAFT,
				inboundEmailId: { not: null },
			},
			select: { inboundEmailId: true },
			distinct: ['inboundEmailId'],
		});
		return rows
			.map((r) => r.inboundEmailId)
			.filter((v): v is string => v !== null);
	}

	private async loadCounts(
		base: Prisma.InboundEmailWhereInput,
		draftReadyIds: string[]
	): Promise<InboxCounts> {
		const chipCounts = await Promise.all(
			INBOX_CHIP_ORDER.map((tag) =>
				this.prisma.inboundEmail.count({
					where: { AND: [base, exclusiveTagWhere(tag, draftReadyIds)] },
				})
			)
		);
		const all = await this.prisma.inboundEmail.count({ where: base });

		const counts = Object.fromEntries(
			INBOX_TAGS.map((tag) => [tag, 0])
		) as InboxCounts;
		counts.ALL = all;
		INBOX_CHIP_ORDER.forEach((tag, i) => {
			counts[tag] = chipCounts[i];
		});
		return counts;
	}

	private async loadPosition(
		id: string,
		receivedAt: Date,
		scope: Prisma.InboundEmailWhereInput
	): Promise<{
		index: number;
		total: number;
		prevId: string | null;
		nextId: string | null;
	}> {
		const within = (extra: Prisma.InboundEmailWhereInput) => ({
			AND: [scope, extra],
		});
		const [ahead, total, newer, older] = await Promise.all([
			this.prisma.inboundEmail.count({
				where: within({ receivedAt: { gt: receivedAt } }),
			}),
			this.prisma.inboundEmail.count({ where: scope }),
			this.prisma.inboundEmail.findFirst({
				where: within({ receivedAt: { gt: receivedAt } }),
				orderBy: { receivedAt: 'asc' },
				select: { id: true },
			}),
			this.prisma.inboundEmail.findFirst({
				where: within({ receivedAt: { lt: receivedAt }, id: { not: id } }),
				orderBy: { receivedAt: 'desc' },
				select: { id: true },
			}),
		]);
		return {
			index: ahead,
			total,
			prevId: newer?.id ?? null,
			nextId: older?.id ?? null,
		};
	}

	private async loadThread(
		conversationId: string | null
	): Promise<InboxThreadMessage[]> {
		if (!conversationId) {
			return [];
		}
		const self = this.outlook.mailboxAddress.toLowerCase();
		try {
			const messages =
				await this.outlook.fetchConversationMessages(conversationId);
			return messages.map((m) => {
				const fromAddress = m.from?.emailAddress?.address ?? null;
				return {
					id: m.id,
					fromName: m.from?.emailAddress?.name ?? null,
					fromAddress,
					toRecipients: (m.toRecipients ?? [])
						.map((r) => r.emailAddress?.address)
						.filter((a): a is string => Boolean(a)),
					subject: m.subject ?? null,
					receivedDateTime: m.receivedDateTime,
					preview: m.bodyPreview ?? '',
					bodyText: htmlToPlainText(m.body?.content ?? '', m.body?.contentType),
					hasAttachments: Boolean(m.hasAttachments),
					isOutbound: (fromAddress ?? '').toLowerCase() === self,
				};
			});
		} catch {
			return [];
		}
	}

	private itemsSummary(
		lines: {
			item: { itemName: string; quantity: Prisma.Decimal; uom: string };
		}[]
	): string | null {
		if (lines.length === 0) return null;
		if (lines.length === 1) {
			const it = lines[0].item;
			return `${it.itemName} · ${Number(it.quantity)} ${it.uom}`;
		}
		return `${lines.length} items`;
	}

	private decodeEntities(input: string): string {
		return input
			.replace(/&nbsp;/g, ' ')
			.replace(/&amp;/g, '&')
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&quot;/g, '"')
			.replace(/&#39;/g, "'");
	}

	private snippet(body: string | null): string {
		if (!body) return '';
		const flat = body.replace(/\s+/g, ' ').trim();
		return flat.length > SNIPPET_LENGTH
			? `${flat.slice(0, SNIPPET_LENGTH)}…`
			: flat;
	}

	private asJsonArray<T>(value: Prisma.JsonValue | null): T[] {
		return Array.isArray(value) ? (value as T[]) : [];
	}
}
