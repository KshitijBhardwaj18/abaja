import { XhrApi } from '@ewsjs/xhr';
import {
	HttpException,
	Injectable,
	Logger,
	UnauthorizedException,
} from '@nestjs/common';
import {
	BasePropertySet,
	BodyType,
	ConfigurationApi,
	DateTime,
	type EmailAddress,
	type EmailAddressCollection,
	EmailMessage,
	EmailMessageSchema,
	ExchangeService,
	ExchangeVersion,
	FileAttachment,
	type Item,
	ItemId,
	ItemSchema,
	ItemView,
	MessageBody,
	PropertySet,
	SearchFilter,
	SortDirection,
	Uri,
	WebCredentials,
	WellKnownFolderName,
} from 'ews-javascript-api';
import { config } from 'src/common/env-config';
import { OutlookService } from './outlook.service';
import type {
	ConversationMessage,
	GraphRecipient,
	InboxMessage,
	OutlookAttachment,
	ReplyInput,
	SendEmailInput,
	SendEmailResult,
} from './outlook.types';

const PAGE_SIZE = 50;

@Injectable()
export class EwsMailboxService extends OutlookService {
	private readonly logger = new Logger(EwsMailboxService.name);
	private service: ExchangeService | null = null;

	/**
	 * Lazily builds the EWS client so the process never crashes when EWS env
	 * vars are absent (e.g. local Graph setup). Only invoked on the first
	 * mailbox operation, which only happens when MAILBOX_PROVIDER=ews.
	 */
	private getService(): ExchangeService {
		if (this.service) {
			return this.service;
		}

		const { url, username, password, domain } = config.ews;
		if (!url) {
			throw new Error('EWS_URL is not configured');
		}
		if (!username || !password) {
			throw new Error('EWS_USERNAME and EWS_PASSWORD are required');
		}

		// NtlmProvider parses the domain out of a DOMAIN\\user username.
		const ntlmUser = domain ? `${domain}\\${username}` : username;
		const xhr = new XhrApi().useNtlmAuthentication(ntlmUser, password);
		ConfigurationApi.ConfigureXHR(xhr);

		const service = new ExchangeService(ExchangeVersion.Exchange2013);
		service.Url = new Uri(url);
		service.Credentials = new WebCredentials(ntlmUser, password);

		this.service = service;
		return service;
	}

	async fetchInboxMessagesSince(since: Date): Promise<InboxMessage[]> {
		try {
			const service = this.getService();
			const filter = new SearchFilter.IsGreaterThanOrEqualTo(
				ItemSchema.DateTimeReceived,
				new DateTime(since.getTime())
			);

			const messages: InboxMessage[] = [];
			let offset = 0;
			let more = true;

			while (more) {
				const view = new ItemView(PAGE_SIZE, offset);
				view.PropertySet = new PropertySet(BasePropertySet.IdOnly);
				view.OrderBy.Add(ItemSchema.DateTimeReceived, SortDirection.Ascending);

				const results = await service.FindItems(
					WellKnownFolderName.Inbox,
					filter,
					view
				);
				const items = results.Items;

				if (items.length > 0) {
					await service.LoadPropertiesForItems(
						items,
						this.messagePropertySet()
					);
					for (const item of items) {
						const email = item as EmailMessage;
						messages.push({
							id: this.serviceId(item.Id),
							conversationId: this.serviceId(item.ConversationId) || undefined,
							subject: item.Subject ?? undefined,
							receivedDateTime: this.toIso(item.DateTimeReceived),
							hasAttachments: item.HasAttachments,
							from: this.toRecipient(email.From),
							toRecipients: this.toRecipients(email.ToRecipients),
							ccRecipients: this.toRecipients(email.CcRecipients),
							body: this.toBody(item.Body),
						});
					}
				}

				offset += items.length;
				more = results.MoreAvailable && items.length > 0;
			}

			return messages;
		} catch (error: unknown) {
			this.handleEwsError(error, 'fetch inbox messages');
		}
	}

	async fetchConversationMessages(
		conversationId: string
	): Promise<ConversationMessage[]> {
		try {
			const service = this.getService();
			const filter = new SearchFilter.IsEqualTo(
				ItemSchema.ConversationId,
				conversationId
			);
			const folders = [
				WellKnownFolderName.Inbox,
				WellKnownFolderName.SentItems,
			];

			const collected: Item[] = [];
			for (const folder of folders) {
				const view = new ItemView(PAGE_SIZE);
				view.PropertySet = new PropertySet(BasePropertySet.IdOnly);
				const results = await service.FindItems(folder, filter, view);
				collected.push(...results.Items);
			}

			if (collected.length === 0) {
				return [];
			}

			await service.LoadPropertiesForItems(
				collected,
				this.messagePropertySet()
			);

			return collected
				.map((item) => {
					const email = item as EmailMessage;
					const body = this.toBody(item.Body);
					return {
						id: this.serviceId(item.Id),
						subject: item.Subject ?? undefined,
						receivedDateTime: this.toIso(item.DateTimeReceived),
						bodyPreview: (body?.content ?? '')
							.replace(/\s+/g, ' ')
							.trim()
							.slice(0, 255),
						hasAttachments: item.HasAttachments,
						from: this.toRecipient(email.From),
						toRecipients: this.toRecipients(email.ToRecipients),
						body,
					};
				})
				.sort((a, b) => a.receivedDateTime.localeCompare(b.receivedDateTime));
		} catch (error: unknown) {
			this.handleEwsError(error, 'fetch conversation messages');
		}
	}

	async fetchAttachments(messageId: string): Promise<OutlookAttachment[]> {
		try {
			const service = this.getService();
			const email = await EmailMessage.Bind(
				service,
				new ItemId(messageId),
				new PropertySet(BasePropertySet.IdOnly, ItemSchema.Attachments)
			);

			const attachments: OutlookAttachment[] = [];
			const collection = email.Attachments;
			for (let i = 0; i < collection.Count; i += 1) {
				const attachment = collection._getItem(i);
				if (!(attachment instanceof FileAttachment)) {
					continue;
				}
				await attachment.Load();
				const base64 = attachment.Base64Content;
				if (!base64) {
					continue;
				}
				attachments.push({
					name: attachment.Name ?? 'attachment',
					contentType: attachment.ContentType ?? 'application/octet-stream',
					size: attachment.Size ?? 0,
					content: Buffer.from(base64, 'base64'),
				});
			}

			return attachments;
		} catch (error: unknown) {
			this.handleEwsError(error, 'fetch attachments');
		}
	}

	async sendEmailAndCaptureIds(
		input: SendEmailInput
	): Promise<SendEmailResult> {
		try {
			const service = this.getService();
			const message = new EmailMessage(service);
			message.Subject = input.subject;
			message.Body = this.buildBody(input.body, input.bodyType);
			message.ToRecipients.Add(input.to);

			await message.Save(WellKnownFolderName.Drafts);
			return await this.sendDraftAndResolve(service, message, 'send email');
		} catch (error: unknown) {
			this.handleEwsError(error, 'send email');
		}
	}

	async replyToMessageAndCaptureIds(
		replyToMessageId: string,
		input: ReplyInput
	): Promise<SendEmailResult> {
		return this.composeFromMessageAndSend(
			replyToMessageId,
			'reply',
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
			'forward',
			input,
			'forward message'
		);
	}

	private async composeFromMessageAndSend(
		sourceMessageId: string,
		mode: 'reply' | 'forward',
		input: ReplyInput,
		errorContext: string
	): Promise<SendEmailResult> {
		try {
			const service = this.getService();
			const source = await EmailMessage.Bind(
				service,
				new ItemId(sourceMessageId)
			);

			const response =
				mode === 'reply' ? source.CreateReply(false) : source.CreateForward();
			response.Subject = input.subject;
			response.Body = this.buildBody(input.body, input.bodyType);
			for (const address of input.to) {
				response.ToRecipients.Add(address);
			}
			for (const address of input.cc ?? []) {
				response.CcRecipients.Add(address);
			}

			const draft = await response.Save(WellKnownFolderName.Drafts);
			return await this.sendDraftAndResolve(service, draft, errorContext);
		} catch (error: unknown) {
			this.handleEwsError(error, errorContext);
		}
	}

	private async sendDraftAndResolve(
		service: ExchangeService,
		draft: EmailMessage,
		errorContext: string
	): Promise<SendEmailResult> {
		await draft.Load(
			new PropertySet(
				BasePropertySet.IdOnly,
				EmailMessageSchema.InternetMessageId,
				ItemSchema.ConversationId
			)
		);

		const internetMessageId = draft.InternetMessageId ?? '';
		const draftConversationId = this.serviceId(draft.ConversationId);

		await draft.SendAndSaveCopy();

		// EWS does not return the sent message's ids synchronously, so poll the
		// Sent Items folder a few times to resolve them.
		let resolved: { id: string; conversationId: string } | null = null;
		for (let attempt = 0; attempt < 3; attempt += 1) {
			if (attempt > 0) {
				await new Promise((resolve) => setTimeout(resolve, 600));
			}

			const view = new ItemView(25);
			view.PropertySet = new PropertySet(
				BasePropertySet.IdOnly,
				EmailMessageSchema.InternetMessageId,
				ItemSchema.ConversationId
			);
			view.OrderBy.Add(ItemSchema.DateTimeReceived, SortDirection.Descending);

			const results = await service.FindItems(
				WellKnownFolderName.SentItems,
				view
			);
			const items = results.Items;

			if (internetMessageId) {
				const byMessageId = items.find(
					(item) =>
						(item as EmailMessage).InternetMessageId === internetMessageId
				);
				if (byMessageId) {
					resolved = {
						id: this.serviceId(byMessageId.Id),
						conversationId:
							this.serviceId(byMessageId.ConversationId) || draftConversationId,
					};
					break;
				}
			}

			if (draftConversationId) {
				const byConversation = items.find(
					(item) => this.serviceId(item.ConversationId) === draftConversationId
				);
				if (byConversation) {
					resolved = {
						id: this.serviceId(byConversation.Id),
						conversationId: draftConversationId,
					};
					break;
				}
			}
		}

		const outlookMessageId = resolved?.id ?? this.serviceId(draft.Id);
		const outlookConversationId =
			resolved?.conversationId || draftConversationId;

		if (!outlookConversationId) {
			throw new Error(`EWS did not return conversationId for ${errorContext}`);
		}

		this.logger.log(`${errorContext} completed from ${this.mailboxAddress}`);
		return { outlookMessageId, outlookConversationId };
	}

	private messagePropertySet(): PropertySet {
		const propertySet = new PropertySet(
			BasePropertySet.IdOnly,
			ItemSchema.Subject,
			ItemSchema.DateTimeReceived,
			ItemSchema.HasAttachments,
			ItemSchema.ConversationId,
			ItemSchema.Body,
			EmailMessageSchema.From,
			EmailMessageSchema.ToRecipients,
			EmailMessageSchema.CcRecipients
		);
		propertySet.RequestedBodyType = BodyType.Text;
		return propertySet;
	}

	private buildBody(body: string, bodyType?: 'text' | 'html'): MessageBody {
		const escaped = body
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
		return new MessageBody(
			bodyType === 'html' ? BodyType.HTML : BodyType.Text,
			escaped
		);
	}

	private toRecipient(
		address: EmailAddress | undefined
	): { emailAddress?: { address?: string } } | undefined {
		const value = address?.Address;
		if (!value) {
			return undefined;
		}
		return { emailAddress: { address: value } };
	}

	private toRecipients(
		collection: EmailAddressCollection | undefined
	): GraphRecipient[] {
		const recipients: GraphRecipient[] = [];
		if (!collection) {
			return recipients;
		}
		for (let i = 0; i < collection.Count; i += 1) {
			const address = collection._getItem(i)?.Address;
			if (address) {
				recipients.push({ emailAddress: { address } });
			}
		}
		return recipients;
	}

	private toBody(
		body: MessageBody | undefined
	): { content?: string; contentType?: string } | undefined {
		if (!body) {
			return undefined;
		}
		return {
			content: body.Text ?? '',
			contentType: body.BodyType === BodyType.HTML ? 'html' : 'text',
		};
	}

	private serviceId(id: { UniqueId?: string } | null | undefined): string {
		return id?.UniqueId ?? '';
	}

	private toIso(dateTime: DateTime | null | undefined): string {
		if (!dateTime) {
			return new Date(0).toISOString();
		}
		try {
			return dateTime.ToISOString();
		} catch {
			return new Date(dateTime.TotalMilliSeconds).toISOString();
		}
	}

	private handleEwsError(error: unknown, action: string): never {
		if (error instanceof HttpException) {
			throw error;
		}

		const candidate =
			error && typeof error === 'object'
				? (error as Record<string, unknown>)
				: null;

		// ews-javascript-api throws non-Error objects (SOAP faults, XHR
		// rejections). Log the raw value so the actual cause is never swallowed.
		this.logger.error(
			{
				err: error,
				ewsError: candidate
					? {
							name: candidate.name,
							message: candidate.message,
							faultString: candidate.faultString ?? candidate.FaultString,
							status: candidate.status ?? candidate.statusCode,
							statusText: candidate.statusText,
							responseText:
								typeof candidate.responseText === 'string'
									? candidate.responseText.slice(0, 2000)
									: undefined,
						}
					: { value: String(error) },
			},
			`Failed to ${action} via EWS`
		);

		let detail: string;
		if (typeof error === 'string') {
			detail = error;
		} else if (error instanceof Error) {
			detail = error.message;
		} else if (candidate) {
			const message =
				(candidate.message as string) ||
				(candidate.faultString as string) ||
				(candidate.FaultString as string) ||
				(candidate.responseText as string) ||
				(candidate.statusText as string) ||
				(typeof candidate.statusCode === 'number'
					? `HTTP ${candidate.statusCode}`
					: '') ||
				(typeof candidate.status === 'number'
					? `HTTP ${candidate.status}`
					: '');
			if (message) {
				detail = message;
			} else {
				try {
					detail = JSON.stringify(error);
				} catch {
					detail = String(error);
				}
			}
		} else {
			detail = String(error);
		}

		throw new UnauthorizedException(`Failed to ${action} via EWS: ${detail}`);
	}
}
