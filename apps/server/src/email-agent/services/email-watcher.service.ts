import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InboundEmailStatus } from '@repo/db';
import { S3Service } from 'src/aws/services/s3.service';
import { config } from 'src/common/env-config';
import { OutlookService } from 'src/outlook/outlook.service';
import type { GraphRecipient, InboxMessage } from 'src/outlook/outlook.types';
import { PrismaService } from 'src/prisma/prisma.service';
import { htmlToPlainText } from '../utils/email-text.util';
import { SqsService } from './sqs.service';

const ATTACHMENT_PREFIX = 'inbound-email-attachments';

type AttachmentRow = {
	fileName: string;
	contentType: string;
	sizeBytes: number;
	storageKey: string;
};

const OVERLAP_MS = 60_000;

@Injectable()
export class EmailWatcherService {
	private readonly logger = new Logger(EmailWatcherService.name);
	private isRunning = false;

	constructor(
		private readonly prisma: PrismaService,
		private readonly outlook: OutlookService,
		private readonly sqs: SqsService,
		private readonly s3: S3Service
	) {}

	@Cron(config.emailAgent.pollCron)
	async handleTick(): Promise<void> {
		if (!config.emailAgent.enabled || !config.sqs.inboundQueueUrl) {
			return;
		}
		if (this.isRunning) {
			this.logger.warn('Poll skipped - previous tick still running');
			return;
		}

		this.isRunning = true;
		try {
			const since = await this.getSince();
			const messages = await this.outlook.fetchInboxMessagesSince(since);

			let queued = 0;
			for (const message of messages) {
				try {
					if (await this.persistAndEnqueue(message)) {
						queued += 1;
					}
				} catch (error: unknown) {
					const detail = error instanceof Error ? error.message : String(error);
					const sender = message.from?.emailAddress?.address ?? 'unknown';
					this.logger.error(
						`Poll: failed to process message ${message.id} from ${sender}: ${detail}`
					);
				}
			}

			if (queued > 0) {
				this.logger.log(`Poll: queued ${queued} new inbound email(s)`);
			}
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.error(`Poll tick failed: ${detail}`);
		} finally {
			this.isRunning = false;
		}
	}

	private async getSince(): Promise<Date> {
		const last = await this.prisma.inboundEmail.aggregate({
			_max: { receivedAt: true },
		});
		if (last._max.receivedAt) {
			return new Date(last._max.receivedAt.getTime() - OVERLAP_MS);
		}
		return new Date(Date.now() - config.emailAgent.lookbackMinutes * 60_000);
	}

	private async persistAndEnqueue(message: InboxMessage): Promise<boolean> {
		const fromAddress =
			message.from?.emailAddress?.address?.toLowerCase() ?? '';
		const mailbox = config.outlook.mailbox.toLowerCase();

		if (!fromAddress || fromAddress === mailbox) {
			return false;
		}

		const existing = await this.prisma.inboundEmail.findUnique({
			where: { outlookMessageId: message.id },
		});
		if (existing) {
			if (existing.processingStatus === InboundEmailStatus.QUEUED) {
				await this.sqs.enqueueInbound(existing.id);
				return true;
			}
			return false;
		}

		const attachments = message.hasAttachments
			? await this.storeAttachments(message.id)
			: [];

		const saved = await this.prisma.inboundEmail.create({
			data: {
				outlookMessageId: message.id,
				conversationId: message.conversationId ?? null,
				fromAddress,
				fromDomain: fromAddress.split('@')[1]?.toLowerCase() ?? fromAddress,
				toRecipients: this.extractAddresses(message.toRecipients),
				ccRecipients: this.extractAddresses(message.ccRecipients),
				subject: message.subject ?? '',
				bodyText: this.toPlainText(
					message.body?.content ?? '',
					message.body?.contentType
				),
				receivedAt: new Date(message.receivedDateTime),
				hasAttachments: Boolean(message.hasAttachments),
				processingStatus: InboundEmailStatus.QUEUED,
				attachments: { create: attachments },
			},
		});

		await this.sqs.enqueueInbound(saved.id);
		return true;
	}
	private async storeAttachments(
		outlookMessageId: string
	): Promise<AttachmentRow[]> {
		const attachments = await this.outlook.fetchAttachments(outlookMessageId);
		const keyBase = outlookMessageId.replace(/[^\w.-]+/g, '_');
		const rows: AttachmentRow[] = [];
		let index = 0;
		for (const attachment of attachments) {
			const safeName = attachment.name.replace(/[^\w.-]+/g, '_');
			const storageKey = `${ATTACHMENT_PREFIX}/${keyBase}/${index}-${safeName}`;
			await this.s3.uploadBuffer(
				storageKey,
				attachment.content,
				attachment.contentType
			);
			rows.push({
				fileName: attachment.name,
				contentType: attachment.contentType,
				sizeBytes: attachment.size,
				storageKey,
			});
			index += 1;
		}
		return rows;
	}

	private extractAddresses(recipients?: GraphRecipient[]): string[] {
		if (!recipients?.length) {
			return [];
		}
		return recipients
			.map((r) => r.emailAddress?.address?.toLowerCase().trim())
			.filter((address): address is string => Boolean(address));
	}

	private toPlainText(content: string, contentType?: string): string {
		return htmlToPlainText(content, contentType);
	}
}
