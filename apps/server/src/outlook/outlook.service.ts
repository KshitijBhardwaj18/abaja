import { Client } from '@microsoft/microsoft-graph-client';
import {
	HttpException,
	Injectable,
	Logger,
	UnauthorizedException,
} from '@nestjs/common';
import 'isomorphic-fetch';
import { config } from 'src/common/env-config';
import { MailboxAuthService } from './mailbox-auth.service';
import type {
	ConversationMessage,
	InboxMessage,
	OutlookAttachment,
	ReplyInput,
	SendEmailInput,
	SendEmailResult,
} from './outlook.types';

type GraphAttachment = {
	'@odata.type'?: string;
	name?: string;
	contentType?: string;
	size?: number;
	contentBytes?: string;
};

const toGraphRecipients = (addresses: string[]) =>
	addresses
		.map((a) => a.trim())
		.filter(Boolean)
		.map((address) => ({ emailAddress: { address } }));

export abstract class OutlookService {
	get mailboxAddress(): string {
		return config.outlook.mailbox.toLowerCase();
	}

	abstract fetchInboxMessagesSince(since: Date): Promise<InboxMessage[]>;

	abstract fetchConversationMessages(
		conversationId: string
	): Promise<ConversationMessage[]>;

	abstract fetchAttachments(messageId: string): Promise<OutlookAttachment[]>;

	abstract sendEmailAndCaptureIds(
		input: SendEmailInput
	): Promise<SendEmailResult>;

	abstract replyToMessageAndCaptureIds(
		replyToMessageId: string,
		input: ReplyInput
	): Promise<SendEmailResult>;

	abstract forwardMessageAndCaptureIds(
		forwardMessageId: string,
		input: ReplyInput
	): Promise<SendEmailResult>;
}

@Injectable()
export class GraphMailboxService extends OutlookService {
	private readonly logger = new Logger(GraphMailboxService.name);

	constructor(private readonly mailboxAuth: MailboxAuthService) {
		super();
	}

	private getClient(accessToken: string): Client {
		return Client.init({
			authProvider: (done) => {
				done(null, accessToken);
			},
		});
	}

	private get mailboxEmail(): string {
		return config.outlook.mailbox.toLowerCase();
	}

	async fetchInboxMessagesSince(since: Date): Promise<InboxMessage[]> {
		try {
			const accessToken = await this.mailboxAuth.getAccessToken();
			const client = this.getClient(accessToken);
			const path = `/users/${encodeURIComponent(this.mailboxEmail)}/mailFolders/inbox/messages`;

			const messages: InboxMessage[] = [];
			let nextUrl: string | undefined = path;
			let isFirstPage = true;

			while (nextUrl) {
				const request = isFirstPage
					? client
							.api(nextUrl)
							.filter(`receivedDateTime ge ${since.toISOString()}`)
							.select(
								'id,conversationId,from,toRecipients,ccRecipients,subject,body,receivedDateTime,hasAttachments'
							)
							.orderby('receivedDateTime asc')
							.top(50)
					: client.api(nextUrl);

				const response = await request.get();
				const page = (response.value ?? []) as InboxMessage[];
				messages.push(...page);

				nextUrl = response['@odata.nextLink'] as string | undefined;
				isFirstPage = false;
			}

			return messages;
		} catch (error: unknown) {
			this.handleOutlookError(error, 'fetch inbox messages');
		}
	}

	async fetchConversationMessages(
		conversationId: string
	): Promise<ConversationMessage[]> {
		try {
			const accessToken = await this.mailboxAuth.getAccessToken();
			const client = this.getClient(accessToken);
			const path = `/users/${encodeURIComponent(this.mailboxEmail)}/messages`;
			const escaped = conversationId.replace(/'/g, "''");

			const response = (await client
				.api(path)
				.filter(`conversationId eq '${escaped}'`)
				.select(
					'id,from,toRecipients,subject,receivedDateTime,bodyPreview,hasAttachments,body'
				)
				.top(50)
				.get()) as { value?: ConversationMessage[] };

			return (response.value ?? []).sort((a, b) =>
				a.receivedDateTime.localeCompare(b.receivedDateTime)
			);
		} catch (error: unknown) {
			this.handleOutlookError(error, 'fetch conversation messages');
		}
	}

	async fetchAttachments(messageId: string): Promise<OutlookAttachment[]> {
		try {
			const accessToken = await this.mailboxAuth.getAccessToken();
			const client = this.getClient(accessToken);
			const path = `/users/${encodeURIComponent(this.mailboxEmail)}/messages/${encodeURIComponent(messageId)}/attachments`;

			const response = (await client.api(path).get()) as {
				value?: GraphAttachment[];
			};

			const attachments: OutlookAttachment[] = [];
			for (const item of response.value ?? []) {
				if (
					item['@odata.type'] !== '#microsoft.graph.fileAttachment' ||
					!item.contentBytes
				) {
					continue;
				}
				attachments.push({
					name: item.name ?? 'attachment',
					contentType: item.contentType ?? 'application/octet-stream',
					size: item.size ?? 0,
					content: Buffer.from(item.contentBytes, 'base64'),
				});
			}
			return attachments;
		} catch (error: unknown) {
			this.handleOutlookError(error, 'fetch attachments');
		}
	}

	async sendEmailAndCaptureIds(
		input: SendEmailInput
	): Promise<SendEmailResult> {
		try {
			const accessToken = await this.mailboxAuth.getAccessToken();
			const client = this.getClient(accessToken);
			const userPath = `/users/${encodeURIComponent(this.mailboxEmail)}`;

			const draft = (await client.api(`${userPath}/messages`).post({
				subject: input.subject,
				body: {
					contentType: input.bodyType === 'html' ? 'HTML' : 'Text',
					content: input.body,
				},
				toRecipients: [{ emailAddress: { address: input.to } }],
			})) as { id?: string; conversationId?: string };

			const draftId = String(draft.id ?? '');
			if (!draftId) {
				throw new Error('Microsoft Graph did not return a draft message id');
			}

			let outlookConversationId = draft.conversationId
				? String(draft.conversationId)
				: '';

			if (!outlookConversationId) {
				const draftDetails = (await client
					.api(`${userPath}/messages/${draftId}`)
					.select('conversationId')
					.get()) as { conversationId?: string };
				outlookConversationId = draftDetails.conversationId
					? String(draftDetails.conversationId)
					: '';
			}

			await client.api(`${userPath}/messages/${draftId}/send`).post({});

			const resolved = await this.resolveSentMessageAfterSend(
				client,
				userPath,
				draftId,
				outlookConversationId
			);
			const outlookMessageId = resolved?.id ?? draftId;
			if (resolved?.conversationId) {
				outlookConversationId = resolved.conversationId;
			}

			if (!outlookConversationId) {
				throw new Error(
					'Microsoft Graph did not return conversationId for sent email'
				);
			}

			this.logger.log(`Email sent from ${this.mailboxEmail} to ${input.to}`);
			return { outlookMessageId, outlookConversationId };
		} catch (error: unknown) {
			this.handleOutlookError(error, 'send email');
		}
	}

	async replyToMessageAndCaptureIds(
		replyToMessageId: string,
		input: ReplyInput
	): Promise<SendEmailResult> {
		return this.composeFromMessageAndSend(
			replyToMessageId,
			'createReply',
			input,
			'reply to message'
		);
	}

	async forwardMessageAndCaptureIds(
		forwardMessageId: string,
		input: ReplyInput
	): Promise<SendEmailResult> {
		return this.composeFromMessageAndSend(
			forwardMessageId,
			'createForward',
			input,
			'forward message'
		);
	}

	private async composeFromMessageAndSend(
		sourceMessageId: string,
		endpoint: 'createReply' | 'createForward',
		input: ReplyInput,
		errorContext: string
	): Promise<SendEmailResult> {
		try {
			const accessToken = await this.mailboxAuth.getAccessToken();
			const client = this.getClient(accessToken);
			const userPath = `/users/${encodeURIComponent(this.mailboxEmail)}`;
			const messagePath = `${userPath}/messages/${encodeURIComponent(sourceMessageId)}`;

			const draft = (await client
				.api(`${messagePath}/${endpoint}`)
				.post({})) as {
				id?: string;
				conversationId?: string;
			};

			const draftId = String(draft.id ?? '');
			if (!draftId) {
				throw new Error('Microsoft Graph did not return a draft id');
			}

			await client.api(`${userPath}/messages/${draftId}`).patch({
				subject: input.subject,
				body: {
					contentType: input.bodyType === 'html' ? 'HTML' : 'Text',
					content: input.body,
				},
				toRecipients: toGraphRecipients(input.to),
				ccRecipients: toGraphRecipients(input.cc ?? []),
			});

			let outlookConversationId = draft.conversationId
				? String(draft.conversationId)
				: '';
			if (!outlookConversationId) {
				const draftDetails = (await client
					.api(`${userPath}/messages/${draftId}`)
					.select('conversationId')
					.get()) as { conversationId?: string };
				outlookConversationId = draftDetails.conversationId
					? String(draftDetails.conversationId)
					: '';
			}

			await client.api(`${userPath}/messages/${draftId}/send`).post({});

			const resolved = await this.resolveSentMessageAfterSend(
				client,
				userPath,
				draftId,
				outlookConversationId
			);
			const outlookMessageId = resolved?.id ?? draftId;
			if (resolved?.conversationId) {
				outlookConversationId = resolved.conversationId;
			}

			if (!outlookConversationId) {
				throw new Error(
					'Microsoft Graph did not return conversationId for message'
				);
			}

			this.logger.log(
				`${endpoint} sent from ${this.mailboxEmail} on message ${sourceMessageId}`
			);
			return { outlookMessageId, outlookConversationId };
		} catch (error: unknown) {
			this.handleOutlookError(error, errorContext);
		}
	}

	private async resolveSentMessageAfterSend(
		client: Client,
		userPath: string,
		draftId: string,
		conversationId: string
	): Promise<{ id: string; conversationId: string } | null> {
		for (let attempt = 0; attempt < 3; attempt += 1) {
			if (attempt > 0) {
				await new Promise((resolve) => setTimeout(resolve, 500));
			}

			try {
				const message = (await client
					.api(`${userPath}/messages/${draftId}`)
					.select('id,conversationId')
					.get()) as { id?: string; conversationId?: string };

				if (message.id && message.conversationId) {
					return {
						id: String(message.id),
						conversationId: String(message.conversationId),
					};
				}
			} catch {
				// Draft id may no longer resolve after send; try sent-items lookup below.
			}
		}

		if (!conversationId) {
			return null;
		}

		for (let attempt = 0; attempt < 2; attempt += 1) {
			if (attempt > 0) {
				await new Promise((resolve) => setTimeout(resolve, 750));
			}

			const response = (await client
				.api(`${userPath}/mailFolders/sentItems/messages`)
				.top(25)
				.select('id,conversationId,sentDateTime')
				.orderby('sentDateTime desc')
				.get()) as {
				value?: Array<{ id?: string; conversationId?: string }>;
			};

			const match = (response.value ?? []).find(
				(message) => message.conversationId === conversationId
			);
			if (match?.id && match.conversationId) {
				return {
					id: String(match.id),
					conversationId: String(match.conversationId),
				};
			}
		}

		return null;
	}

	private handleOutlookError(error: unknown, action: string): never {
		if (error instanceof HttpException) {
			throw error;
		}

		const graphError = this.extractGraphError(error);
		const detail =
			graphError?.message ??
			(error instanceof Error ? error.message : 'Unknown error');
		const status = graphError?.status ?? 401;

		this.logger.error(`Failed to ${action}`, detail);

		if (status === 403) {
			throw new UnauthorizedException(
				`Outlook permission denied for ${action}. Re-run \`pnpm outlook:authorize\` with Mail.Send scope.`
			);
		}

		throw new UnauthorizedException(
			`Failed to ${action} via Outlook: ${detail}`
		);
	}

	private extractGraphError(
		error: unknown
	): { message: string; status?: number } | null {
		if (!error || typeof error !== 'object') {
			return null;
		}

		const graphError = error as {
			statusCode?: number;
			message?: string;
			body?: string;
		};

		if (graphError.message) {
			return { message: graphError.message, status: graphError.statusCode };
		}

		if (typeof graphError.body === 'string') {
			try {
				const parsed = JSON.parse(graphError.body) as {
					error?: { message?: string; code?: string };
				};
				const message = parsed.error?.message || parsed.error?.code;
				if (message) {
					return { message, status: graphError.statusCode };
				}
			} catch {
				return { message: graphError.body, status: graphError.statusCode };
			}
		}

		return null;
	}
}
