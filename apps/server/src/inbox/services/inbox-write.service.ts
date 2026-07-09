import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import {
	EmailAgentAction,
	OutboundEmailCategory,
	OutboundEmailStatus,
	type Prisma,
	QuoteReviewStatus,
} from '@repo/db';
import { ConversationStatusService } from 'src/email-agent/services/conversation-status.service';
import { ReplyAnalyzerService } from 'src/email-agent/services/reply-analyzer.service';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { ReplyEmailDto } from '../dto/reply-email.dto';
import type { UpdateInboxDto } from '../dto/update-inbox.dto';

@Injectable()
export class InboxWriteService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly outlook: OutlookService,
		private readonly conversationStatus: ConversationStatusService,
		private readonly replyAnalyzer: ReplyAnalyzerService
	) {}

	async update(id: string, dto: UpdateInboxDto): Promise<{ message: string }> {
		const email = await this.prisma.inboundEmail.findUnique({
			where: { id },
			select: { id: true, matchedRfqSupplierId: true },
		});
		if (!email) {
			throw new NotFoundException('Email not found');
		}

		const data: Prisma.InboundEmailUpdateInput = {};
		if (dto.actionTag !== undefined) {
			data.actionTag = dto.actionTag;
		}
		if (dto.reviewStatus !== undefined) {
			data.reviewStatus = dto.reviewStatus;
		}
		if (dto.isRead !== undefined) {
			data.isRead = dto.isRead;
			data.readAt = dto.isRead ? new Date() : null;
		}
		if (dto.matchedRfqSupplierId !== undefined) {
			data.matchedRfqSupplier = dto.matchedRfqSupplierId
				? { connect: { id: dto.matchedRfqSupplierId } }
				: { disconnect: true };
		}

		const shouldRecompute =
			dto.actionTag === undefined &&
			(dto.reviewStatus !== undefined ||
				dto.matchedRfqSupplierId !== undefined);

		await this.prisma.$transaction(async (tx) => {
			await tx.inboundEmail.update({ where: { id }, data });
			await this.logUpdate(tx, id, email.matchedRfqSupplierId, dto);

			if (shouldRecompute) {
				const affected = new Set<string>();
				if (email.matchedRfqSupplierId) {
					affected.add(email.matchedRfqSupplierId);
				}
				if (dto.matchedRfqSupplierId) {
					affected.add(dto.matchedRfqSupplierId);
				}
				for (const rfqSupplierId of affected) {
					await this.conversationStatus.recompute(tx, rfqSupplierId);
				}
			}
		});

		return { message: 'Email updated' };
	}

	async reply(
		id: string,
		dto: ReplyEmailDto,
		userId: string
	): Promise<{ message: string }> {
		const email = await this.prisma.inboundEmail.findUnique({
			where: { id },
			select: {
				id: true,
				outlookMessageId: true,
				fromAddress: true,
				matchedRfqSupplierId: true,
				matchedRfqSupplier: {
					select: { supplier: { select: { email: true } } },
				},
			},
		});
		if (!email) {
			throw new NotFoundException('Email not found');
		}
		if (!email.matchedRfqSupplierId) {
			throw new BadRequestException(
				'Link this email to a supplier before replying'
			);
		}

		const mode = dto.mode ?? 'reply';
		const isForward = mode === 'forward';
		const supplierEmail =
			email.matchedRfqSupplier?.supplier.email ?? email.fromAddress;
		const to = dto.to?.length ? dto.to : [supplierEmail];
		const cc = dto.cc ?? [];

		const sent = isForward
			? await this.outlook.forwardMessageAndCaptureIds(email.outlookMessageId, {
					to,
					cc,
					subject: dto.subject,
					body: dto.body,
					bodyType: 'html',
				})
			: await this.outlook.replyToMessageAndCaptureIds(email.outlookMessageId, {
					to,
					cc,
					subject: dto.subject,
					body: dto.body,
					bodyType: 'html',
				});

		const rfqSupplierId = email.matchedRfqSupplierId;
		await this.prisma.$transaction(async (tx) => {
			await tx.outboundEmail.create({
				data: {
					rfqSupplierId,
					inboundEmailId: id,
					category: isForward
						? OutboundEmailCategory.FORWARD
						: OutboundEmailCategory.CLARIFICATION,
					status: OutboundEmailStatus.SENT,
					bodyText: dto.body,
					replyToMessageId: email.outlookMessageId,
					sentAt: new Date(),
					sentById: userId,
				},
			});
			await tx.outboundEmail.updateMany({
				where: { inboundEmailId: id, status: OutboundEmailStatus.DRAFT },
				data: { status: OutboundEmailStatus.DISCARDED },
			});
			if (!isForward) {
				await this.replyAnalyzer.resolveAnsweredQuestions(
					tx,
					rfqSupplierId,
					dto.body,
					id
				);
			}
			await this.conversationStatus.recompute(tx, rfqSupplierId);
			await tx.rfqSupplier.update({
				where: { id: rfqSupplierId },
				data: { emailMessageId: sent.outlookMessageId },
			});
			await tx.emailAgentLog.create({
				data: {
					action: EmailAgentAction.REPLY_SENT,
					description: `Manual ${isForward ? 'forward' : 'reply'} sent: ${dto.subject}`,
					inboundEmailId: id,
					rfqSupplierId,
					metadata: { outlookMessageId: sent.outlookMessageId, mode },
				},
			});
		});

		return { message: isForward ? 'Message forwarded' : 'Reply sent' };
	}

	async discardDraft(id: string): Promise<{ message: string }> {
		await this.prisma.outboundEmail.updateMany({
			where: { inboundEmailId: id, status: OutboundEmailStatus.DRAFT },
			data: { status: OutboundEmailStatus.DISCARDED },
		});
		return { message: 'Draft discarded' };
	}

	private async logUpdate(
		tx: Prisma.TransactionClient,
		inboundEmailId: string,
		existingRfqSupplierId: string | null,
		dto: UpdateInboxDto
	): Promise<void> {
		const relinked = dto.matchedRfqSupplierId !== undefined;
		const confirmed = dto.reviewStatus === QuoteReviewStatus.CONFIRMED;
		if (!relinked && !confirmed) {
			return;
		}
		const rfqSupplierId = relinked
			? dto.matchedRfqSupplierId
			: existingRfqSupplierId;
		await tx.emailAgentLog.create({
			data: {
				action: confirmed
					? EmailAgentAction.QUOTE_CONFIRMED
					: EmailAgentAction.EMAIL_MATCHED,
				description: confirmed
					? 'Quote confirmed by reviewer'
					: 'Email re-linked to supplier by reviewer',
				inboundEmailId,
				rfqSupplierId: rfqSupplierId ?? undefined,
			},
		});
	}
}
