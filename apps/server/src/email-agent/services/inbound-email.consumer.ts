import {
	DeleteMessageCommand,
	type Message,
	ReceiveMessageCommand,
} from '@aws-sdk/client-sqs';
import {
	Injectable,
	Logger,
	type OnModuleDestroy,
	type OnModuleInit,
} from '@nestjs/common';
import {
	EmailAgentAction,
	EmailIntent,
	InboundEmailStatus,
	Prisma,
} from '@repo/db';
import type { ExtractionResult, MatchResult } from '@repo/types';
import { config } from 'src/common/env-config';
import { PrismaService } from 'src/prisma/prisma.service';
import type { InboundQueueMessage } from '../email-agent.types';
import { ConversationStatusService } from './conversation-status.service';
import { DrafterService, type DraftResult } from './drafter.service';
import { ExtractorService } from './extractor.service';
import { MatcherService } from './matcher.service';
import { SqsService } from './sqs.service';

@Injectable()
export class InboundEmailConsumer implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(InboundEmailConsumer.name);
	private running = false;
	private readonly abortController = new AbortController();

	constructor(
		private readonly prisma: PrismaService,
		private readonly sqs: SqsService,
		private readonly matcher: MatcherService,
		private readonly extractor: ExtractorService,
		private readonly drafter: DrafterService,
		private readonly conversationStatus: ConversationStatusService
	) {}

	onModuleInit(): void {
		if (!config.emailAgent.enabled || !config.sqs.inboundQueueUrl) {
			this.logger.log(
				'Inbound SQS consumer disabled (set EMAIL_AGENT_ENABLED=true + SQS_INBOUND_QUEUE_URL)'
			);
			return;
		}
		this.running = true;

		const workers = config.emailAgent.concurrency;
		for (let i = 0; i < workers; i += 1) {
			void this.pollLoop(i);
		}
		this.logger.log(`Inbound SQS consumer started (${workers} workers)`);
	}

	onModuleDestroy(): void {
		this.running = false;
		this.abortController.abort();
	}

	private async pollLoop(workerId: number): Promise<void> {
		const client = this.sqs.getClient();

		while (this.running) {
			try {
				const res = await client.send(
					new ReceiveMessageCommand({
						QueueUrl: config.sqs.inboundQueueUrl,
						MaxNumberOfMessages: 1,
						WaitTimeSeconds: 20,
					}),
					{ abortSignal: this.abortController.signal }
				);

				for (const message of res.Messages ?? []) {
					await this.handleMessage(message, workerId);
				}
			} catch (error: unknown) {
				if (!this.running) {
					return;
				}
				const detail = error instanceof Error ? error.message : String(error);
				this.logger.error(`SQS worker ${workerId} receive failed: ${detail}`);
				await new Promise((resolve) => setTimeout(resolve, 5000));
			}
		}
	}

	private async handleMessage(
		message: Message,
		workerId: number
	): Promise<void> {
		let inboundEmailId: string | undefined;
		try {
			const body = JSON.parse(
				message.Body ?? '{}'
			) as Partial<InboundQueueMessage>;
			inboundEmailId = body.inboundEmailId;
			if (!inboundEmailId) {
				this.logger.warn(
					`Dropping SQS message with no inboundEmailId: ${message.Body ?? '(empty body)'}`
				);
				await this.deleteMessage(message);
				return;
			}

			const email = await this.prisma.inboundEmail.findUnique({
				where: { id: inboundEmailId },
			});
			if (!email) {
				await this.deleteMessage(message);
				return;
			}
			if (email.processingStatus === InboundEmailStatus.PROCESSED) {
				await this.deleteMessage(message);
				return;
			}

			this.logger.log(
				`Worker ${workerId} picked up inbound email ${inboundEmailId} from ${email.fromAddress}` +
					(email.subject ? ` (subject: "${email.subject}")` : '') +
					(email.hasAttachments ? ' [has attachments]' : '')
			);

			await this.prisma.inboundEmail.update({
				where: { id: inboundEmailId },
				data: { processingStatus: InboundEmailStatus.PROCESSING },
			});

			this.logger.log(`Worker ${workerId} matching email ${inboundEmailId}`);
			const result = await this.matcher.match(email);
			this.logger.log(
				`Worker ${workerId} matched email ${inboundEmailId}: ` +
					`${result.rfqSupplierId ? `rfqSupplier=${result.rfqSupplierId}` : 'UNMATCHED'} ` +
					`[method=${result.method ?? '-'} intent=${result.intent ?? '-'} ` +
					`confidence=${result.confidence ?? '-'}]`
			);

			let extraction: ExtractionResult | null = null;
			if (result.rfqSupplierId && result.intent === EmailIntent.QUOTE) {
				this.logger.log(
					`Worker ${workerId} extracting quote info from email ${inboundEmailId} ` +
						`for rfqSupplier ${result.rfqSupplierId}`
				);
				extraction = await this.extractor.extract(email, result.rfqSupplierId);
				this.logger.log(
					`Worker ${workerId} extraction ${extraction ? 'completed' : 'produced no result'} ` +
						`for email ${inboundEmailId}` +
						(extraction
							? `: ${extraction.lines.length} line(s), ` +
								`${extraction.missingFields.length} gap(s), ` +
								`${extraction.openQuestions.length} question(s)`
							: '')
				);
			}

			const eid = inboundEmailId;
			const matchedId = result.rfqSupplierId;

			let draft: DraftResult | null = null;
			const draftableGaps =
				extraction != null &&
				(extraction.missingFields.length > 0 ||
					extraction.openQuestions.length > 0);
			const draftableQuestion = result.intent === EmailIntent.QUESTION;
			if (
				config.emailAgent.draftEnabled &&
				matchedId &&
				(draftableGaps || draftableQuestion)
			) {
				this.logger.log(
					`Worker ${workerId} drafting reply for email ${inboundEmailId} ` +
						`(rfqSupplier ${matchedId})`
				);
				draft = await this.drafter.build({
					email,
					rfqSupplierId: matchedId,
					extraction,
				});
			}

			await this.prisma.$transaction(async (tx) => {
				await tx.inboundEmail.update({
					where: { id: eid },
					data: {
						matchedRfqSupplierId: result.rfqSupplierId,
						matchMethod: result.method,
						matchConfidence: result.confidence,
						intent: result.intent,
						actionTag: result.actionTag,
						aiReasoning: result.reasoning,
						errorMessage: null,
						processingStatus: InboundEmailStatus.PROCESSED,
					},
				});

				if (matchedId) {
					await tx.rfqSupplier.update({
						where: { id: matchedId },
						data: { lastInboundAt: email.receivedAt },
					});
				}

				await this.recordMatchLog(tx, eid, email.fromAddress, result);

				if (extraction && matchedId) {
					await this.extractor.persist(tx, eid, matchedId, extraction);
				}

				if (draft && matchedId) {
					await this.drafter.persist(tx, eid, matchedId, draft);
				}

				if (matchedId) {
					await this.conversationStatus.onInboundProcessed(tx, eid, matchedId);
				}
			});

			this.logger.log(
				`Worker ${workerId} processed ${inboundEmailId} from ${email.fromAddress}: ` +
					`${result.rfqSupplierId ? 'MATCHED' : 'UNMATCHED'} ` +
					`[method=${result.method ?? '-'} intent=${result.intent ?? '-'} ` +
					`confidence=${result.confidence ?? '-'} tag=${result.actionTag}]` +
					(extraction
						? ` extracted=${extraction.lines.length} line(s), ` +
							`${extraction.missingFields.length} gap(s), ` +
							`${extraction.openQuestions.length} question(s)`
						: '') +
					(draft ? ` + reply drafted [${draft.category}]` : '')
			);

			if (extraction) {
				this.logger.log(
					`Extraction for ${matchedId}: ${JSON.stringify({
						header: extraction.header,
						lines: extraction.lines,
						missingFields: extraction.missingFields,
						openQuestions: extraction.openQuestions,
					})}`
				);
			}

			await this.deleteMessage(message);
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.error(
				`Worker ${workerId} failed to process inbound email ${inboundEmailId ?? '(unparsable)'}: ${detail}`
			);
			if (inboundEmailId) {
				await this.prisma.inboundEmail
					.update({
						where: { id: inboundEmailId },
						data: { errorMessage: detail },
					})
					.catch(() => undefined);
			}
		}
	}

	private async recordMatchLog(
		tx: Prisma.TransactionClient,
		inboundEmailId: string,
		fromAddress: string,
		result: MatchResult
	): Promise<void> {
		await tx.emailAgentLog.create({
			data: {
				action: result.rfqSupplierId
					? EmailAgentAction.EMAIL_MATCHED
					: EmailAgentAction.EMAIL_UNMATCHED,
				description: result.reasoning,
				inboundEmailId,
				rfqSupplierId: result.rfqSupplierId,
				metadata: {
					fromAddress,
					method: result.method,
					confidence: result.confidence,
					intent: result.intent,
				},
			},
		});
	}

	private async deleteMessage(message: Message): Promise<void> {
		if (!message.ReceiptHandle) {
			return;
		}
		await this.sqs.getClient().send(
			new DeleteMessageCommand({
				QueueUrl: config.sqs.inboundQueueUrl,
				ReceiptHandle: message.ReceiptHandle,
			})
		);
	}
}
