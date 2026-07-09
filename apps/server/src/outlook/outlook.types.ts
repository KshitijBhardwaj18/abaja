export type GraphRecipient = { emailAddress?: { address?: string } };

export type SendEmailInput = {
	to: string;
	subject: string;
	body: string;
	bodyType?: 'text' | 'html';
};

export type ReplyInput = {
	to: string[];
	cc?: string[];
	subject: string;
	body: string;
	bodyType?: 'text' | 'html';
};

export type SendEmailResult = {
	outlookMessageId: string;
	outlookConversationId: string;
};

export type InboxMessage = {
	id: string;
	conversationId?: string;
	subject?: string;
	receivedDateTime: string;
	hasAttachments?: boolean;
	from?: { emailAddress?: { address?: string } };
	toRecipients?: GraphRecipient[];
	ccRecipients?: GraphRecipient[];
	body?: { content?: string; contentType?: string };
};

export type OutlookAttachment = {
	name: string;
	contentType: string;
	size: number;
	content: Buffer;
};

export type ConversationMessage = {
	id: string;
	subject?: string;
	receivedDateTime: string;
	bodyPreview?: string;
	hasAttachments?: boolean;
	from?: { emailAddress?: { address?: string; name?: string } };
	toRecipients?: { emailAddress?: { address?: string; name?: string } }[];
	body?: { content?: string; contentType?: string };
};

export type TokenResponse = {
	access_token: string;
	refresh_token?: string;
	expires_in: number;
	error?: string;
	error_description?: string;
};
