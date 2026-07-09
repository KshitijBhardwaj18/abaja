import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { Injectable, Logger } from '@nestjs/common';
import { config } from 'src/common/env-config';

@Injectable()
export class SqsService {
	private readonly logger = new Logger(SqsService.name);
	private readonly client = new SQSClient({
		region: config.sqs.region,
		credentials: {
			accessKeyId: config.sqs.accessKeyId,
			secretAccessKey: config.sqs.secretAccessKey,
		},
	});

	getClient(): SQSClient {
		return this.client;
	}

	async enqueueInbound(inboundEmailId: string): Promise<void> {
		if (!config.sqs.inboundQueueUrl) {
			this.logger.warn('SQS_INBOUND_QUEUE_URL not set — skipping enqueue');
			return;
		}

		await this.client.send(
			new SendMessageCommand({
				QueueUrl: config.sqs.inboundQueueUrl,
				MessageBody: JSON.stringify({ inboundEmailId }),
			})
		);
	}
}
