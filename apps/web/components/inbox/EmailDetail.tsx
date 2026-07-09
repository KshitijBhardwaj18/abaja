'use client';

import type {
	EmailActionTag,
	InboxThreadMessage,
	ReplyMode,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { cn } from '@repo/ui/lib/utils';
import {
	Archive,
	ArrowLeft,
	Check,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	ExternalLink,
	Forward,
	Mail,
	Printer,
	Reply,
	ReplyAll,
	Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import {
	useDiscardDraftMutation,
	useInboxDetailQuery,
	useInboxRfqOptionsQuery,
	useInboxRfqSupplierOptionsQuery,
	useReplyMutation,
	useSetReadMutation,
	useUpdateInboxMutation,
} from '@/queries';
import { InboxService } from '@/services/inbox.service';
import { EmailReplyEditor } from './EmailReplyEditor';
import { cleanBody, cleanPreview, prettySender } from './email-body';
import { readInboxFilters } from './filters';
import { MessageCard } from './MessageCard';
import { SingleSelectCombobox } from './SingleSelectCombobox';
import { INBOX_TAG_CONFIG } from './tag-config';

const ACTION_TAG_OPTIONS: { value: EmailActionTag; label: string }[] = [
	{ value: 'TO_REVIEW', label: 'To review' },
	{ value: 'TO_RESPOND', label: 'Needs reply' },
	{ value: 'AWAITING_SUPPLIER', label: 'Waiting on supplier' },
	{ value: 'INFORMATIONAL', label: 'FYI' },
	{ value: 'REVIEWED', label: 'Reviewed' },
	{ value: 'RESOLVED', label: 'Resolved' },
	{ value: 'IGNORED', label: 'Ignored' },
];

function escapeHtml(input: string): string {
	return input
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

function uniqEmails(list: string[]): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const a of list) {
		const key = a.toLowerCase();
		if (a && !seen.has(key)) {
			seen.add(key);
			out.push(a);
		}
	}
	return out;
}

export function EmailDetail({ id }: { id: string }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const qs = searchParams.toString();
	// biome-ignore lint/correctness/useExhaustiveDependencies: filters derive from the URL string, not the searchParams object identity
	const filters = useMemo(() => readInboxFilters(searchParams), [qs]);

	const { data: email, isLoading } = useInboxDetailQuery(id, filters);
	const updateMutation = useUpdateInboxMutation(id);
	const replyMutation = useReplyMutation(id);
	const setReadMutation = useSetReadMutation(id);
	const discardDraftMutation = useDiscardDraftMutation(id);
	const [downloadingId, setDownloadingId] = useState<string | null>(null);
	const [showDetails, setShowDetails] = useState(true);
	const [showThread, setShowThread] = useState(false);
	const [composeMode, setComposeMode] = useState<ReplyMode | null>(null);
	const [draftClosed, setDraftClosed] = useState(false);
	// biome-ignore lint/correctness/useExhaustiveDependencies: re-arm the draft editor when navigating to another email
	useEffect(() => {
		setDraftClosed(false);
		setComposeMode(null);
	}, [id]);

	const isUnread = email && !email.isRead;
	// biome-ignore lint/correctness/useExhaustiveDependencies: auto-mark read once when the email loads unread; mutation ref is stable
	useEffect(() => {
		if (isUnread) {
			setReadMutation.mutate(true);
		}
	}, [isUnread]);

	const [rfqId, setRfqId] = useState('');
	const [rfqOpen, setRfqOpen] = useState(false);
	const [rfqSearch, setRfqSearch] = useState('');
	const [debouncedRfqSearch] = useDebounce(rfqSearch, 300);
	// biome-ignore lint/correctness/useExhaustiveDependencies: reset the RFQ selection only when the email's matched RFQ changes
	useEffect(() => {
		setRfqId(email?.rfq?.id ?? '');
	}, [email?.rfq?.id, id]);
	const rfqOptions = useInboxRfqOptionsQuery(debouncedRfqSearch, rfqOpen);
	const rfqSupplierOptions = useInboxRfqSupplierOptionsQuery(rfqId);

	const downloadAttachment = async (attachmentId: string, fileName: string) => {
		try {
			setDownloadingId(attachmentId);
			await InboxService.downloadAttachment(id, attachmentId, fileName);
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Could not download attachment'
			);
		} finally {
			setDownloadingId(null);
		}
	};

	if (isLoading || !email) {
		return (
			<>
				<PageHeader breadcrumbs={['Inbox']} />
				<div className='p-8 text-center text-sm text-muted-foreground'>
					Loading…
				</div>
			</>
		);
	}

	const tag = INBOX_TAG_CONFIG[email.tag];
	const canReply = Boolean(email.supplier);

	const body = cleanBody(email.bodyText);
	const senderName = email.supplier?.name ?? email.fromAddress;

	const currentId = email.outlookMessageId ?? email.id;
	const currentMessage: InboxThreadMessage = email.thread.find(
		(m) => m.id === currentId
	) ??
		email.thread.find((m) => !m.isOutbound) ?? {
			id: currentId,
			fromName: email.supplier?.name ?? null,
			fromAddress: email.fromAddress,
			toRecipients: email.toRecipients,
			subject: email.subject,
			receivedDateTime:
				typeof email.receivedAt === 'string'
					? email.receivedAt
					: new Date(email.receivedAt).toISOString(),
			preview: '',
			bodyText: email.bodyText ?? '',
			hasAttachments: email.hasAttachments,
			isOutbound: false,
		};

	const outboundReplies = email.sentReplies;

	const earlierMessages = email.thread.filter(
		(m) => !m.isOutbound && m.id !== currentMessage.id
	);

	const supplierEmail = email.supplier?.email ?? email.fromAddress;
	const baseSubject = (email.subject ?? '')
		.replace(/^(re|fwd?|fw):\s*/i, '')
		.trim();
	const forwardBody = () => {
		const quoted = (body.main || '')
			.split('\n')
			.map((l) => `<p>${escapeHtml(l) || '<br>'}</p>`)
			.join('');
		return (
			'<p></p>' +
			'<p>---------- Forwarded message ----------</p>' +
			`<p>From: ${escapeHtml(senderName)} &lt;${escapeHtml(email.fromAddress ?? '')}&gt;</p>` +
			`<p>Subject: ${escapeHtml(email.subject ?? '')}</p>` +
			'<p></p>' +
			quoted
		);
	};
	const composeDefaults = (mode: ReplyMode) => {
		if (mode === 'forward') {
			return {
				to: [] as string[],
				cc: [] as string[],
				subject: `Fwd: ${baseSubject}`,
				initialBody: forwardBody(),
			};
		}
		const self = email.mailboxAddress.toLowerCase();
		const cc =
			mode === 'replyAll'
				? uniqEmails(
						[...email.toRecipients, ...email.ccRecipients].filter((a) => {
							const lower = a?.toLowerCase();
							return (
								a && lower !== supplierEmail.toLowerCase() && lower !== self
							);
						})
					)
				: [];
		return {
			to: [supplierEmail],
			cc,
			subject: `Re: ${baseSubject}`,
			initialBody: undefined as string | undefined,
		};
	};
	const defaults = composeMode ? composeDefaults(composeMode) : null;
	const draft = email.draft;
	const showDraftEditor =
		Boolean(draft) && composeMode === null && !draftClosed && canReply;

	const markReviewed = () => updateMutation.mutate({ actionTag: 'REVIEWED' });
	const ignore = () => updateMutation.mutate({ actionTag: 'IGNORED' });

	const suffix = qs ? `?${qs}` : '';
	const goTo = (path: string) => router.push(`${path}${suffix}`);

	const markUnread = () => {
		setReadMutation.mutate(false);
		goTo('/inbox');
	};

	return (
		<>
			<PageHeader breadcrumbs={['Inbox']} />
			<div className='flex min-h-0 flex-1 flex-col'>
				<div className='flex items-center justify-between border-b bg-background px-3 py-2'>
					<div className='flex items-center gap-2 text-muted-foreground'>
						<Button
							variant='ghost'
							size='icon'
							className='text-muted-foreground hover:text-foreground'
							onClick={() => goTo('/inbox')}
							title='Back to inbox'
						>
							<ArrowLeft className='size-[18px]' />
						</Button>
						<span className='mx-1 h-6 w-px bg-border' />
						<Button
							variant='ghost'
							size='icon'
							className='text-muted-foreground hover:text-foreground'
							onClick={markReviewed}
							disabled={updateMutation.isPending}
							title='Mark as reviewed'
						>
							<Check className='size-[18px]' />
						</Button>
						<Button
							variant='ghost'
							size='icon'
							className='text-muted-foreground hover:text-foreground'
							onClick={ignore}
							disabled={updateMutation.isPending}
							title='Move to ignored'
						>
							<Archive className='size-[18px]' />
						</Button>
						<Button
							variant='ghost'
							size='icon'
							className='text-muted-foreground hover:text-foreground'
							onClick={markUnread}
							title='Mark as unread'
						>
							<Mail className='size-[18px]' />
						</Button>
						<Button
							variant='ghost'
							size='icon'
							className='text-muted-foreground hover:text-foreground'
							onClick={() => window.print()}
							title='Print'
						>
							<Printer className='size-[18px]' />
						</Button>
					</div>

					<div className='flex items-center gap-1 text-sm text-muted-foreground'>
						<span>
							{email.position.index + 1} of {email.position.total}
						</span>
						<Button
							variant='ghost'
							size='icon'
							disabled={!email.position.prevId}
							onClick={() =>
								email.position.prevId && goTo(`/inbox/${email.position.prevId}`)
							}
							title='Previous'
						>
							<ChevronLeft className='size-4' />
						</Button>
						<Button
							variant='ghost'
							size='icon'
							disabled={!email.position.nextId}
							onClick={() =>
								email.position.nextId && goTo(`/inbox/${email.position.nextId}`)
							}
							title='Next'
						>
							<ChevronRight className='size-4' />
						</Button>
					</div>
				</div>

				<div className='min-h-0 flex-1 overflow-y-auto'>
					<div className='space-y-3 px-6 py-5'>
						<div className='flex items-start justify-between gap-4'>
							<h1 className='text-xl font-semibold leading-snug'>
								{email.subject || '(no subject)'}
							</h1>
							<div className='flex shrink-0 items-center gap-2'>
								<span
									className={cn(
										'rounded-md px-2 py-0.5 text-xs font-medium',
										tag.badge
									)}
								>
									{tag.label}
								</span>
								<span className='rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'>
									Inbox
								</span>
								<button
									type='button'
									onClick={() => setShowDetails((s) => !s)}
									className='inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground'
								>
									Details
									{showDetails ? (
										<ChevronUp className='size-3.5' />
									) : (
										<ChevronDown className='size-3.5' />
									)}
								</button>
							</div>
						</div>

						<div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground'>
							{email.rfq && (
								<Link
									href={`/requests/view/${email.rfq.requisitionId}`}
									className='inline-flex items-center gap-1 font-mono text-foreground hover:underline'
								>
									{email.rfq.rfqNumber}
									<ExternalLink className='size-3' />
								</Link>
							)}
							{email.supplier && (
								<>
									<span className='text-muted-foreground/40'>·</span>
									<Link
										href={`/suppliers/${email.supplier.id}`}
										className='inline-flex items-center gap-1 text-foreground hover:underline'
									>
										{email.supplier.name}
										<ExternalLink className='size-3' />
									</Link>
								</>
							)}
							{email.itemsSummary && (
								<>
									<span className='text-muted-foreground/40'>·</span>
									<span>{email.itemsSummary}</span>
								</>
							)}
							{email.handlerName && (
								<>
									<span className='text-muted-foreground/40'>·</span>
									<span>Handler: {email.handlerName}</span>
								</>
							)}
							{(email.draft?.aiReasoning ?? email.aiReasoning) && (
								<span className='inline-flex items-center gap-1.5'>
									<Sparkles className='size-3.5 shrink-0' />
									<span>
										{email.draft?.aiReasoning ?? email.aiReasoning}
										{email.matchConfidence != null && (
											<span className='ml-1 text-muted-foreground/70'>
												({Math.round(email.matchConfidence * 100)}%)
											</span>
										)}
									</span>
								</span>
							)}
						</div>

						{showDetails && (
							<div className='flex flex-wrap gap-2'>
								<Select
									value={email.actionTag ?? undefined}
									onValueChange={(v) =>
										updateMutation.mutate({ actionTag: v as EmailActionTag })
									}
								>
									<SelectTrigger className='h-8 w-auto min-w-40 gap-2'>
										<SelectValue placeholder='Status' />
									</SelectTrigger>
									<SelectContent>
										{ACTION_TAG_OPTIONS.map((o) => (
											<SelectItem key={o.value} value={o.value}>
												{o.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								<SingleSelectCombobox
									options={(rfqOptions.data ?? []).map((r) => ({
										value: r.id,
										label: r.rfqNumber,
									}))}
									value={rfqId}
									valueLabel={email.rfq?.rfqNumber}
									onChange={setRfqId}
									placeholder='Link RFQ'
									searchPlaceholder='Search RFQs…'
									isLoading={rfqOptions.isLoading}
									searchValue={rfqSearch}
									onSearchChange={setRfqSearch}
									onOpenChange={setRfqOpen}
								/>

								<SingleSelectCombobox
									options={(rfqSupplierOptions.data ?? []).map((s) => ({
										value: s.rfqSupplierId,
										label: s.supplierName,
									}))}
									value={
										email.rfq?.id === rfqId
											? (email.supplier?.rfqSupplierId ?? '')
											: ''
									}
									valueLabel={email.supplier?.name}
									onChange={(rfqSupplierId) =>
										updateMutation.mutate({
											matchedRfqSupplierId: rfqSupplierId,
										})
									}
									placeholder='Link supplier'
									searchPlaceholder='Search suppliers…'
									isLoading={rfqSupplierOptions.isLoading}
									disabled={!rfqId}
								/>
							</div>
						)}

						<div className='-mx-6 border-t' />

						<MessageCard
							message={currentMessage}
							isCurrent
							email={email}
							downloadingId={downloadingId}
							onDownload={downloadAttachment}
							onReply={() => setComposeMode('reply')}
							onForward={() => setComposeMode('forward')}
							onMarkUnread={markUnread}
							onIgnore={ignore}
						/>

						{outboundReplies.map((m) => (
							<div key={m.id}>
								<div className='-mx-6 border-t' />
								<MessageCard
									message={m}
									isCurrent={false}
									email={email}
									downloadingId={downloadingId}
									onDownload={downloadAttachment}
									onReply={() => setComposeMode('reply')}
									onForward={() => setComposeMode('forward')}
									onMarkUnread={markUnread}
									onIgnore={ignore}
								/>
							</div>
						))}

						{earlierMessages.length > 0 && (
							<div className='rounded-lg border'>
								<button
									type='button'
									onClick={() => setShowThread((s) => !s)}
									className='flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground'
								>
									<span>Earlier in this thread ({earlierMessages.length})</span>
									{showThread ? (
										<ChevronUp className='size-3.5' />
									) : (
										<ChevronDown className='size-3.5' />
									)}
								</button>
								{showThread && (
									<div className='divide-y border-t'>
										{earlierMessages.map((m) => (
											<div key={m.id} className='px-3 py-2 text-xs'>
												<div className='font-medium text-foreground'>
													{prettySender(m.fromAddress)}
												</div>
												<p className='mt-0.5 line-clamp-2 text-muted-foreground'>
													{cleanPreview(m.preview || m.bodyText) ||
														'(no preview)'}
												</p>
											</div>
										))}
									</div>
								)}
							</div>
						)}
					</div>
				</div>

				{composeMode && defaults ? (
					<EmailReplyEditor
						key={composeMode}
						mode={composeMode}
						defaultTo={defaults.to}
						defaultCc={defaults.cc}
						defaultSubject={defaults.subject}
						initialBody={defaults.initialBody}
						isSending={replyMutation.isPending}
						onSend={({ markReviewed, ...payload }) =>
							replyMutation.mutate(payload, {
								onSuccess: () => {
									if (markReviewed) {
										updateMutation.mutate({ actionTag: 'REVIEWED' });
									}
									setComposeMode(null);
								},
							})
						}
						onClose={() => setComposeMode(null)}
					/>
				) : showDraftEditor && draft ? (
					<EmailReplyEditor
						key='draft'
						mode='reply'
						defaultTo={[supplierEmail]}
						defaultCc={[]}
						defaultSubject={`Re: ${baseSubject}`}
						initialBody={draft.bodyText}
						draftNotice
						isSending={replyMutation.isPending}
						onSend={({ markReviewed: _markReviewed, ...payload }) =>
							replyMutation.mutate(payload, {
								onSuccess: () => {
									setDraftClosed(true);
									updateMutation.mutate({ actionTag: 'REVIEWED' });
								},
							})
						}
						onClose={async () => {
							setDraftClosed(true);
							try {
								await discardDraftMutation.mutateAsync();
							} catch {
								// discard failed — reopen so the UI stays truthful to the backend
								setDraftClosed(false);
							}
						}}
					/>
				) : canReply ? (
					<div className='flex items-center gap-2 border-t bg-background px-4 py-3'>
						<Button
							variant='outline'
							className='gap-2 rounded-full'
							onClick={() => setComposeMode('reply')}
						>
							<Reply className='size-4' />
							Reply
						</Button>
						<Button
							variant='outline'
							className='gap-2 rounded-full'
							onClick={() => setComposeMode('replyAll')}
						>
							<ReplyAll className='size-4' />
							Reply to all
						</Button>
						<Button
							variant='outline'
							className='gap-2 rounded-full'
							onClick={() => setComposeMode('forward')}
						>
							<Forward className='size-4' />
							Forward
						</Button>
					</div>
				) : (
					<div className='border-t bg-background px-4 py-3 text-center text-sm text-muted-foreground'>
						Link this email to a supplier before replying.
					</div>
				)}
			</div>
		</>
	);
}
