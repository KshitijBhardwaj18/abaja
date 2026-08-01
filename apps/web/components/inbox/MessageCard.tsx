'use client';

import type { InboxDetail, InboxThreadMessage } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { formatDateTime } from '@repo/utils';
import {
	Archive,
	ChevronDown,
	ChevronUp,
	Forward,
	Mail,
	MoreVertical,
	Paperclip,
	Reply,
	Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { cleanBody, prettySender } from './email-body';

const MISSING_FIELD_LABELS: Record<string, string> = {
	unitPrice: 'Unit price',
	leadTimeDays: 'Lead time',
	taxPct: 'Tax',
	paymentTerms: 'Payment terms',
	currency: 'Currency',
};

function initialsOf(name: string): string {
	return (
		name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0])
			.join('')
			.toUpperCase() || '?'
	);
}

type MessageCardProps = {
	message: InboxThreadMessage;
	isCurrent: boolean;
	email: InboxDetail;
	downloadingId: string | null;
	onDownload: (attachmentId: string, fileName: string) => void;
	onReply: () => void;
	onForward: () => void;
	onMarkUnread: () => void;
	onIgnore: () => void;
};

export function MessageCard({
	message,
	isCurrent,
	email,
	downloadingId,
	onDownload,
	onReply,
	onForward,
	onMarkUnread,
	onIgnore,
}: MessageCardProps) {
	const [showMeta, setShowMeta] = useState(false);
	const [showQuoted, setShowQuoted] = useState(false);

	const body = cleanBody(message.bodyText);
	const displayName = message.isOutbound
		? 'You'
		: (message.fromName ?? prettySender(message.fromAddress));
	const initials = message.isOutbound ? 'YO' : initialsOf(displayName);
	const toLabel = message.isOutbound
		? `to ${email.supplier?.name ?? message.toRecipients[0] ?? 'supplier'}`
		: 'to me';
	const showAi =
		isCurrent &&
		(email.lineEvidence.length > 0 ||
			email.openQuestions.length > 0 ||
			email.missingFields.length > 0);
	const missingLabels = [
		...new Set(
			email.missingFields.map((f) => MISSING_FIELD_LABELS[f.field] ?? f.field)
		),
	];

	return (
		<div className='flex items-start gap-3 pt-4'>
			<div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground'>
				{initials}
			</div>
			<div className='min-w-0 flex-1'>
				<div className='flex items-start justify-between gap-2'>
					<div className='min-w-0'>
						<div className='text-sm'>
							<span className='font-semibold'>{displayName}</span>{' '}
							{message.fromAddress && (
								<span className='text-muted-foreground'>
									&lt;{message.fromAddress}&gt;
								</span>
							)}
						</div>
						<button
							type='button'
							onClick={() => setShowMeta((s) => !s)}
							className='mt-0.5 inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground'
						>
							{toLabel}
							{showMeta ? (
								<ChevronUp className='size-3' />
							) : (
								<ChevronDown className='size-3' />
							)}
						</button>
					</div>
					<div className='flex shrink-0 items-center gap-1'>
						<span className='whitespace-nowrap text-xs text-muted-foreground'>
							{formatDateTime(message.receivedDateTime)}
						</span>
						<Button
							variant='ghost'
							size='icon'
							className='size-7 text-muted-foreground hover:text-foreground'
							onClick={onReply}
							title='Reply'
						>
							<Reply className='size-4' />
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant='ghost' size='icon' className='size-7'>
									<MoreVertical className='size-4' />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align='end'>
								<DropdownMenuItem onClick={onReply}>
									<Reply className='size-4' />
									Reply
								</DropdownMenuItem>
								<DropdownMenuItem onClick={onForward}>
									<Forward className='size-4' />
									Forward
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem onClick={onMarkUnread}>
									<Mail className='size-4' />
									Mark unread
								</DropdownMenuItem>
								<DropdownMenuItem onClick={onIgnore}>
									<Archive className='size-4' />
									Move to ignored
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>

				{showMeta && (
					<div className='mt-2 space-y-1 rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground'>
						<div>
							<span className='inline-block w-10 text-muted-foreground/70'>
								from:
							</span>
							{displayName}
							{message.fromAddress && <> &lt;{message.fromAddress}&gt;</>}
						</div>
						<div>
							<span className='inline-block w-10 text-muted-foreground/70'>
								to:
							</span>
							{message.toRecipients.join(', ') || '-'}
						</div>
						<div>
							<span className='inline-block w-10 text-muted-foreground/70'>
								date:
							</span>
							{formatDateTime(message.receivedDateTime)}
						</div>
					</div>
				)}

				<div className='mt-4 whitespace-pre-line text-[15px] leading-7 text-foreground/90'>
					{body.main || '(empty body)'}
				</div>

				{body.quoted && (
					<div className='mt-2'>
						<button
							type='button'
							onClick={() => setShowQuoted((s) => !s)}
							className='rounded bg-muted px-2 py-0.5 text-xs leading-none text-muted-foreground hover:bg-muted/70'
							title={showQuoted ? 'Hide quoted text' : 'Show quoted text'}
						>
							•••
						</button>
						{showQuoted && (
							<div className='mt-2 whitespace-pre-line border-l-2 pl-3 text-sm leading-6 text-muted-foreground'>
								{body.quoted}
							</div>
						)}
					</div>
				)}

				{isCurrent && email.attachments.length > 0 && (
					<div className='mt-3 flex flex-wrap gap-2'>
						{email.attachments.map((a) => (
							<button
								key={a.id}
								type='button'
								onClick={() => onDownload(a.id, a.fileName)}
								className='inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs hover:bg-muted disabled:opacity-60'
								disabled={downloadingId === a.id}
							>
								<Paperclip className='size-3.5' />
								{a.fileName}
							</button>
						))}
					</div>
				)}

				{!isCurrent && message.hasAttachments && (
					<div className='mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
						<Paperclip className='size-3.5' />
						Has attachment
					</div>
				)}

				{showAi && (
					<div className='mt-4 space-y-2 rounded-lg border p-4'>
						<div className='flex items-center gap-1.5 text-sm font-medium'>
							<Sparkles className='size-4' /> Extracted by agent
						</div>
						{email.lineEvidence.map((line) => (
							<div
								key={line.rfqLineId}
								className='flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground'
							>
								{line.unitPrice != null && (
									<span>
										<span className='text-muted-foreground/60'>Unit price</span>{' '}
										<span className='text-foreground'>
											{line.unitPrice.toLocaleString()}
										</span>
									</span>
								)}
								{line.leadTimeDays != null && (
									<span>
										<span className='text-muted-foreground/60'>Lead time</span>{' '}
										<span className='text-foreground'>
											{line.leadTimeDays} days
										</span>
									</span>
								)}
								{line.paymentTerms && (
									<span>
										<span className='text-muted-foreground/60'>Terms</span>{' '}
										<span className='text-foreground'>{line.paymentTerms}</span>
									</span>
								)}
								<span className='text-muted-foreground/50'>
									({Math.round(line.confidence * 100)}%)
								</span>
							</div>
						))}
						{email.openQuestions.map((q) => (
							<div key={q} className='text-xs text-amber-600'>
								Q: {q}
							</div>
						))}
						{missingLabels.length > 0 && (
							<div className='text-xs text-muted-foreground'>
								Missing: {missingLabels.join(', ')}
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
