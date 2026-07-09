import { Injectable } from '@nestjs/common';
import {
	EmailAgentAction,
	type Prisma,
	QuoteReviewStatus,
	QuoteSource,
	RfqSupplierStatus,
} from '@repo/db';
import { type QuoteExtraction, QuoteExtractionSchema } from '@repo/schemas';
import type {
	ExtractedQuoteHeader,
	ExtractedQuoteLine,
	ExtractionResult,
	MatcherInput,
	MissingQuoteField,
} from '@repo/types';
import { S3Service } from 'src/aws/services/s3.service';
import { LlmFilePart, LlmService } from 'src/llm/llm.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AttachmentParserService } from './attachment-parser.service';

const MIN_LINE_CONFIDENCE = 0.5;

const MAX_RAW_FILES = 5;
const MAX_RAW_FILE_BYTES = 20 * 1024 * 1024;

type LoadedAttachments = {
	text: string;
	files: LlmFilePart[];
};

const SYSTEM_PROMPT = `You read ONE supplier's email replying to a request for quotation (RFQ) and pull out the numbers they quoted. You are given the exact RFQ lines we asked them to price (each with an rfqLineId, product name, quantity and unit).

Rules:
- Only use the rfqLineId values from the provided RFQ lines. Never invent an id. If the supplier quotes a product you cannot confidently map to one of the given lines, leave it out.
- Extract only what the supplier actually stated. Do NOT calculate, infer, or guess a price, tax, or lead time that is not in the email. Use null for anything not stated.
- unitPrice is the per-unit price (not the line total). If they only gave a line total, divide by the quantity ONLY if it is unambiguous; otherwise leave unitPrice null.
- leadTimeDays is the delivery lead time in days (convert "2 weeks" -> 14, "1 month" -> 30).
- taxPct / discountPct are percentages (e.g. 5 for 5%). paymentTerms is free text (e.g. "30 days net").
- confidence (0..1) is how sure you are this line's numbers are correct and mapped to the right RFQ line.
- snippet is the short verbatim phrase from the email the numbers came from.
- header holds quote-wide facts (currency, validity date as YYYY-MM-DD, overall discount, overall payment terms). Per-line payment terms override the header for that line.
- openQuestions: genuine questions the supplier is asking us that a human should answer. Quote details the supplier did not state are not questions — leave those out. Return an empty array if the supplier asked nothing.

Return numbers only; partial quotes are fine — extract what is there and leave the rest null.`;

type RfqContext = {
	rfqNumber: string;
	lines: {
		rfqLineId: string;
		itemName: string;
		quantity: string;
		uom: string;
	}[];
};

@Injectable()
export class ExtractorService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly llm: LlmService,
		private readonly s3: S3Service,
		private readonly attachments: AttachmentParserService
	) {}

	async extract(
		input: MatcherInput,
		rfqSupplierId: string
	): Promise<ExtractionResult | null> {
		if (!this.llm.isConfigured) {
			return null;
		}

		const context = await this.loadRfqContext(rfqSupplierId);
		if (!context || context.lines.length === 0) {
			return null;
		}

		const attachments = await this.loadAttachments(input.id);

		const raw = await this.llm.generateStructured({
			system: SYSTEM_PROMPT,
			prompt: this.buildUserText(input, context, attachments),
			schema: QuoteExtractionSchema,
			files: attachments.files,
		});
		if (!raw) {
			return null;
		}

		return this.validate(raw, context);
	}

	private async loadAttachments(
		inboundEmailId: string
	): Promise<LoadedAttachments> {
		const rows = await this.prisma.inboundEmailAttachment.findMany({
			where: { inboundEmailId },
			select: { fileName: true, contentType: true, storageKey: true },
		});

		const files: LlmFilePart[] = [];
		const blocks: string[] = [];

		for (const row of rows) {
			let buffer: Buffer;
			try {
				buffer = await this.s3.getBuffer(row.storageKey);
			} catch {
				continue;
			}

			const parsed = await this.attachments.parse(
				buffer,
				row.contentType,
				row.fileName
			);
			if (!parsed) {
				continue;
			}

			if (parsed.kind === 'file') {
				if (
					files.length >= MAX_RAW_FILES ||
					buffer.length > MAX_RAW_FILE_BYTES
				) {
					continue;
				}
				files.push({
					data: parsed.data,
					mediaType: parsed.mediaType,
					filename: parsed.filename,
				});
				continue;
			}

			blocks.push(`--- Attachment: ${row.fileName} ---\n${parsed.text}`);
		}

		return { text: blocks.join('\n\n'), files };
	}

	async persist(
		tx: Prisma.TransactionClient,
		inboundEmailId: string,
		rfqSupplierId: string,
		result: ExtractionResult
	): Promise<void> {
		const hasQuote = result.lines.length > 0;

		for (const line of result.lines) {
			await tx.rfqSupplierItem.upsert({
				where: {
					rfqSupplierId_rfqLineId: { rfqSupplierId, rfqLineId: line.rfqLineId },
				},
				create: {
					rfqSupplierId,
					rfqLineId: line.rfqLineId,
					unitPrice: line.unitPrice,
					taxPct: line.taxPct,
					leadTimeDays: line.leadTimeDays,
					paymentTerms: line.paymentTerms ?? result.header.paymentTerms,
				},
				update: {
					unitPrice: line.unitPrice,
					taxPct: line.taxPct,
					leadTimeDays: line.leadTimeDays,
					paymentTerms: line.paymentTerms ?? result.header.paymentTerms,
				},
			});
		}

		if (hasQuote) {
			await tx.rfqSupplier.update({
				where: { id: rfqSupplierId },
				data: {
					selectionStatus: RfqSupplierStatus.QUOTE_DRAFTED,
					quoteSource: QuoteSource.AI,
					currency: result.header.currency ?? undefined,
					discountPct: result.header.discountPct ?? undefined,
					quoteValidUntil: this.parseDate(result.header.quoteValidUntil),
				},
			});
		}

		const inboundData: Prisma.InboundEmailUpdateInput = {
			extractedAt: new Date(),
			lineEvidence: result.lines as unknown as Prisma.InputJsonValue,
			missingFields: result.missingFields as unknown as Prisma.InputJsonValue,
			openQuestions: result.openQuestions,
		};
		if (hasQuote) {
			inboundData.reviewStatus = QuoteReviewStatus.PENDING;
		}
		await tx.inboundEmail.update({
			where: { id: inboundEmailId },
			data: inboundData,
		});

		await tx.emailAgentLog.create({
			data: {
				action: EmailAgentAction.QUOTE_EXTRACTED,
				description: hasQuote
					? `Extracted ${result.lines.length} quote line(s); ${result.missingFields.length} gap(s), ${result.openQuestions.length} question(s).`
					: `No quote lines; recorded ${result.openQuestions.length} question(s).`,
				inboundEmailId,
				rfqSupplierId,
				metadata: {
					lineCount: result.lines.length,
					missingCount: result.missingFields.length,
					openQuestionCount: result.openQuestions.length,
				},
			},
		});
	}

	private async loadRfqContext(
		rfqSupplierId: string
	): Promise<RfqContext | null> {
		const rs = await this.prisma.rfqSupplier.findUnique({
			where: { id: rfqSupplierId },
			select: {
				rfq: {
					select: {
						rfqNumber: true,
						lineItems: {
							select: {
								id: true,
								item: { select: { itemName: true, quantity: true, uom: true } },
							},
						},
					},
				},
			},
		});
		if (!rs) {
			return null;
		}
		return {
			rfqNumber: rs.rfq.rfqNumber,
			lines: rs.rfq.lineItems.map((l) => ({
				rfqLineId: l.id,
				itemName: l.item.itemName,
				quantity: l.item.quantity.toString(),
				uom: l.item.uom,
			})),
		};
	}

	private buildUserText(
		input: MatcherInput,
		context: RfqContext,
		attachments: LoadedAttachments
	): string {
		const lines = context.lines
			.map(
				(l) =>
					`- rfqLineId=${l.rfqLineId} | ${l.itemName} | qty ${l.quantity} ${l.uom}`
			)
			.join('\n');
		const body = input.bodyText ?? '';
		const parts = [
			`RFQ ${context.rfqNumber} — lines we asked this supplier to price:`,
			lines,
			'',
			`Supplier reply (from ${input.fromAddress}):`,
			`Subject: ${input.subject ?? '(none)'}`,
			'Body:',
			body,
		];
		if (attachments.files.length > 0) {
			parts.push(
				'',
				`The supplier attached ${attachments.files.length} file(s) (provided to you directly). The quote may be in them rather than in the body.`
			);
		}
		if (attachments.text) {
			parts.push(
				'',
				'Text extracted from other attachments (e.g. spreadsheets):',
				attachments.text
			);
		}
		return parts.join('\n');
	}

	private validate(
		raw: QuoteExtraction,
		context: RfqContext
	): ExtractionResult {
		const validIds = new Set(context.lines.map((l) => l.rfqLineId));
		const seen = new Set<string>();
		const lines: ExtractedQuoteLine[] = [];

		for (const line of raw.lines) {
			if (
				!validIds.has(line.rfqLineId) ||
				seen.has(line.rfqLineId) ||
				line.confidence < MIN_LINE_CONFIDENCE
			) {
				continue;
			}
			seen.add(line.rfqLineId);
			lines.push({
				rfqLineId: line.rfqLineId,
				unitPrice: this.round(line.unitPrice, 4),
				taxPct: this.round(line.taxPct, 2),
				leadTimeDays: line.leadTimeDays,
				paymentTerms: this.clean(line.paymentTerms),
				confidence: this.round(line.confidence, 3) ?? 0,
				snippet: this.clean(line.snippet),
			});
		}

		const header: ExtractedQuoteHeader = {
			currency: this.clean(raw.header.currency),
			quoteValidUntil: this.clean(raw.header.quoteValidUntil),
			discountPct: this.round(raw.header.discountPct, 2),
			paymentTerms: this.clean(raw.header.paymentTerms),
		};

		const openQuestions = raw.openQuestions
			.map((q) => q.trim())
			.filter((q) => q.length > 0);

		return {
			header,
			lines,
			missingFields: this.collectMissingFields(lines, header),
			openQuestions,
		};
	}

	private collectMissingFields(
		lines: ExtractedQuoteLine[],
		header: ExtractedQuoteHeader
	): MissingQuoteField[] {
		const missing: MissingQuoteField[] = [];
		for (const line of lines) {
			if (line.unitPrice == null) {
				missing.push({ rfqLineId: line.rfqLineId, field: 'unitPrice' });
			}
			if (line.leadTimeDays == null) {
				missing.push({ rfqLineId: line.rfqLineId, field: 'leadTimeDays' });
			}
			if (!(line.paymentTerms ?? header.paymentTerms)) {
				missing.push({ rfqLineId: line.rfqLineId, field: 'paymentTerms' });
			}
		}
		if (lines.length > 0 && !header.currency) {
			missing.push({ rfqLineId: lines[0].rfqLineId, field: 'currency' });
		}
		return missing;
	}

	private parseDate(value: string | null): Date | undefined {
		if (!value) {
			return undefined;
		}
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? undefined : date;
	}

	private round(value: number | null, decimals: number): number | null {
		if (value == null || Number.isNaN(value)) {
			return null;
		}
		const factor = 10 ** decimals;
		return Math.round(value * factor) / factor;
	}

	private clean(value: string | null): string | null {
		const trimmed = value?.trim();
		return trimmed ? trimmed : null;
	}
}
