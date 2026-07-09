'use client';

import { Button } from '@repo/ui/components/button';
import { formatDateTime } from '@repo/utils';
import {
	ArrowLeft,
	ChevronLeft,
	ChevronRight,
	ExternalLink,
	Mail,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { useSentDetailQuery } from '@/queries';
import { cleanBody } from './email-body';
import { readInboxFilters } from './filters';

export function SentDetail({ id }: { id: string }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const qs = searchParams.toString();
	// biome-ignore lint/correctness/useExhaustiveDependencies: filters derive from the URL string, not the searchParams object identity
	const filters = useMemo(() => readInboxFilters(searchParams), [qs]);

	const { data: email, isLoading } = useSentDetailQuery(id, filters);

	const suffix = qs ? `?${qs}` : '';
	const goTo = (path: string) => router.push(`${path}${suffix}`);

	if (isLoading || !email) {
		return (
			<>
				<PageHeader breadcrumbs={['Inbox', 'Sent']} />
				<div className='p-8 text-center text-sm text-muted-foreground'>
					Loading…
				</div>
			</>
		);
	}

	const body = cleanBody(email.bodyText);
	const recipient = email.supplierName ?? email.toAddress ?? 'supplier';
	const subject = email.subject
		? `Re: ${email.subject.replace(/^(re|fwd?|fw):\s*/i, '').trim()}`
		: 'Sent reply';

	return (
		<>
			<PageHeader breadcrumbs={['Inbox', 'Sent']} />
			<div className='flex min-h-0 flex-1 flex-col'>
				<div className='flex items-center justify-between border-b bg-background px-3 py-2'>
					<Button
						variant='ghost'
						size='icon'
						className='text-muted-foreground hover:text-foreground'
						onClick={() => goTo('/inbox')}
						title='Back to Sent'
					>
						<ArrowLeft className='size-[18px]' />
					</Button>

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
							<h1 className='text-xl font-semibold leading-snug'>{subject}</h1>
							<span className='shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'>
								Sent
							</span>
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
							{email.inboundEmailId && (
								<>
									<span className='text-muted-foreground/40'>·</span>
									<button
										type='button'
										onClick={() =>
											email.inboundEmailId &&
											router.push(`/inbox/${email.inboundEmailId}`)
										}
										className='inline-flex items-center gap-1 hover:text-foreground hover:underline'
									>
										<Mail className='size-3.5' />
										View original email
									</button>
								</>
							)}
						</div>

						<div className='-mx-6 border-t' />

						<div className='flex items-start gap-3 pt-1'>
							<div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground'>
								YO
							</div>
							<div className='min-w-0 flex-1'>
								<div className='flex items-start justify-between gap-2'>
									<div className='min-w-0'>
										<div className='text-sm'>
											<span className='font-semibold'>You</span>{' '}
											<span className='text-muted-foreground'>
												&lt;{email.fromAddress}&gt;
											</span>
										</div>
										<div className='mt-0.5 text-xs text-muted-foreground'>
											to {recipient}
										</div>
									</div>
									<span className='shrink-0 whitespace-nowrap text-xs text-muted-foreground'>
										{email.sentAt ? formatDateTime(email.sentAt) : '—'}
									</span>
								</div>

								<div className='mt-4 whitespace-pre-line text-[15px] leading-7 text-foreground/90'>
									{body.main || '(empty body)'}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
