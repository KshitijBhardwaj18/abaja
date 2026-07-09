'use client';

import type { SentListItem } from '@repo/types';
import { formatDate } from '@repo/utils';
import { useRouter, useSearchParams } from 'next/navigation';

export function SentRow({ email }: { email: SentListItem }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const recipient = email.supplierName ?? email.toAddress ?? 'Unknown';

	const qs = searchParams.toString();
	const open = () => {
		router.push(`/inbox/${email.id}${qs ? `?${qs}` : ''}`);
	};

	return (
		<button
			type='button'
			onClick={open}
			className='flex w-full items-center gap-3 py-2.5 pr-4 pl-5 text-left text-[13px] transition-colors hover:bg-muted/40'
		>
			<span className='w-44 shrink-0 truncate text-muted-foreground'>
				To: <span className='text-foreground'>{recipient}</span>
			</span>

			<span className='min-w-0 flex-1 truncate text-muted-foreground'>
				{email.snippet || '(empty)'}
			</span>

			<span className='flex shrink-0 items-center gap-3'>
				<span className='hidden w-36 justify-end md:flex'>
					{email.rfqNumber && (
						<span className='truncate rounded bg-muted/70 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground'>
							{email.rfqNumber}
						</span>
					)}
				</span>
				<span className='w-12 shrink-0 text-right text-xs text-muted-foreground'>
					{email.sentAt ? formatDate(email.sentAt, 'dd MMM') : '—'}
				</span>
			</span>
		</button>
	);
}
