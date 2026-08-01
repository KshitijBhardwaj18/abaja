'use client';

import type { InboxListItem } from '@repo/types';
import { cn } from '@repo/ui/lib/utils';
import { formatDate } from '@repo/utils';
import { Paperclip } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { INBOX_TAG_CONFIG } from './tag-config';

export function InboxRow({ email }: { email: InboxListItem }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const tag = INBOX_TAG_CONFIG[email.tag];
	const sender = email.supplierName ?? email.fromAddress;

	const qs = searchParams.toString();
	const unread = !email.isRead;

	return (
		<button
			type='button'
			onClick={() => router.push(`/inbox/${email.id}${qs ? `?${qs}` : ''}`)}
			className={cn(
				'group relative flex w-full items-center gap-3 py-2.5 pr-4 pl-5 text-left text-[13px] transition-colors',
				unread
					? 'bg-muted hover:bg-muted/80'
					: 'bg-transparent hover:bg-muted/40'
			)}
		>
			{unread && (
				<span className='absolute inset-y-0 left-0 w-[2px] bg-foreground' />
			)}

			<span
				className={cn(
					'w-44 shrink-0 truncate',
					unread ? 'font-medium text-foreground' : 'font-normal'
				)}
			>
				{sender}
			</span>

			<span className='flex min-w-0 flex-1 items-baseline gap-1.5'>
				<span
					className={cn(
						'shrink-0 max-w-[55%] truncate',
						unread ? 'font-medium text-foreground' : 'font-normal'
					)}
				>
					{email.subject || '(no subject)'}
				</span>
				{email.snippet && (
					<span className='truncate text-muted-foreground'>
						- {email.snippet}
					</span>
				)}
			</span>

			{/* right meta */}
			<span className='flex shrink-0 items-center gap-3'>
				{email.hasCc && (
					<span className='rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground'>
						CC
					</span>
				)}
				{email.hasAttachments && (
					<Paperclip className='size-3.5 text-muted-foreground' />
				)}
				<span
					className={cn(
						'whitespace-nowrap text-xs font-medium',
						tag.pill ? cn('rounded-md px-2 py-0.5', tag.badge) : tag.badge
					)}
				>
					{tag.label}
				</span>
				<span className='hidden w-36 justify-end md:flex'>
					{email.rfqNumber && (
						<span className='truncate rounded bg-muted/70 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground'>
							{email.rfqNumber}
						</span>
					)}
				</span>
				<span className='w-12 shrink-0 text-right text-xs text-muted-foreground'>
					{formatDate(email.receivedAt, 'dd MMM')}
				</span>
			</span>
		</button>
	);
}
