'use client';
import type { OnboardingResponse, ReviewOnboardingPayload } from '@repo/types';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/components/alert';
import { Button } from '@repo/ui/components/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import { Textarea } from '@repo/ui/components/textarea';
import {
	AddressesSummary,
	CompanySummary,
	ContactsSummary,
	SummaryCard,
} from '@repo/ui/onboarding/review/ReviewSummaries';
import { formatDateTime } from '@repo/utils';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useState } from 'react';

type ReviewSubmitSectionProps = {
	data: OnboardingResponse;
	onSubmitForReview?: () => Promise<unknown>;
	onReview?: (input: ReviewOnboardingPayload) => Promise<unknown>;
	isBusy: boolean;
};

export default function ReviewSubmitSection({
	data,
	onSubmitForReview,
	onReview,
	isBusy,
}: ReviewSubmitSectionProps) {
	const { supplier, sections } = data;
	const status = supplier.onboardingStatus;
	const isComplete = data.completion.percent >= 100;
	const [rejectOpen, setRejectOpen] = useState(false);
	const [note, setNote] = useState('');

	const submitLabel =
		status === 'UNDER_REVIEW'
			? 'Submitted — awaiting review'
			: status === 'IN_PROGRESS' || status === 'NOT_STARTED'
				? 'Submit for review'
				: 'Resubmit for review';

	return (
		<div className='space-y-6'>
			<div>
				<h2 className='text-lg font-semibold'>Review &amp; Submit</h2>
				<p className='text-muted-foreground mt-1 text-sm'>
					Review everything you&apos;ve entered below, then submit for review.
				</p>
			</div>

			{status === 'REJECTED' && (
				<Alert variant='destructive'>
					<XCircle className='size-4' />
					<AlertTitle>Changes requested</AlertTitle>
					<AlertDescription>
						{supplier.reviewNote ?? 'Please review and resubmit.'}
					</AlertDescription>
				</Alert>
			)}
			{status === 'APPROVED' && (
				<Alert>
					<CheckCircle2 className='size-4 text-emerald-600' />
					<AlertTitle>Approved</AlertTitle>
					<AlertDescription>
						Approved on {formatDateTime(supplier.reviewedAt) ?? '—'}.
					</AlertDescription>
				</Alert>
			)}
			{status === 'UNDER_REVIEW' && (
				<Alert>
					<CheckCircle2 className='size-4 text-blue-600' />
					<AlertTitle>Under review</AlertTitle>
					<AlertDescription>
						Submitted on {formatDateTime(supplier.submittedAt) ?? '—'}.
						We&apos;ll let you know once it&apos;s reviewed.
					</AlertDescription>
				</Alert>
			)}

			<SummaryCard
				title='Company Information'
				complete={sections.company.complete}
				meta={`${sections.company.filled}/${sections.company.required} required`}
			>
				<CompanySummary data={sections.company.data} />
			</SummaryCard>

			<SummaryCard
				title='Contacts'
				complete={sections.contacts.complete}
				meta={`${sections.contacts.filled}/${sections.contacts.required} required`}
			>
				<ContactsSummary data={sections.contacts.data} />
			</SummaryCard>

			<SummaryCard
				title='Addresses'
				complete={sections.addresses.complete}
				meta={`${sections.addresses.filled}/${sections.addresses.required} required`}
			>
				<AddressesSummary data={sections.addresses.data} />
			</SummaryCard>

			{onSubmitForReview && (
				<div className='flex flex-col items-end gap-2'>
					{!isComplete && (
						<p className='text-muted-foreground text-xs'>
							Complete all required sections to enable submission.
						</p>
					)}
					<Button
						type='button'
						onClick={() => onSubmitForReview()}
						disabled={!isComplete || status === 'UNDER_REVIEW' || isBusy}
					>
						{isBusy && <Loader2 className='mr-2 size-4 animate-spin' />}
						{submitLabel}
					</Button>
				</div>
			)}

			{onReview && (
				<div className='flex items-center justify-end gap-2'>
					{status !== 'UNDER_REVIEW' ? (
						<p className='text-muted-foreground text-sm'>
							{status === 'APPROVED'
								? 'This supplier is approved.'
								: status === 'REJECTED'
									? 'Changes were requested. Awaiting the supplier’s resubmission.'
									: 'The supplier has not submitted for review yet.'}
						</p>
					) : (
						<>
							<Button
								type='button'
								variant='outline'
								onClick={() => setRejectOpen(true)}
								disabled={isBusy}
							>
								Reject
							</Button>
							<Button
								type='button'
								onClick={() => onReview({ decision: 'APPROVE' })}
								disabled={isBusy}
							>
								{isBusy && <Loader2 className='mr-2 size-4 animate-spin' />}
								Approve
							</Button>
						</>
					)}
				</div>
			)}

			<Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
				<DialogContent className='sm:max-w-lg'>
					<DialogHeader>
						<DialogTitle>Request changes</DialogTitle>
						<DialogDescription>
							Tell the supplier what needs to be fixed. They&apos;ll see this
							and can resubmit.
						</DialogDescription>
					</DialogHeader>
					<Textarea
						value={note}
						onChange={(e) => setNote(e.target.value)}
						placeholder='Reason for rejection…'
						rows={4}
					/>
					<DialogFooter>
						<Button
							type='button'
							variant='ghost'
							onClick={() => setRejectOpen(false)}
							disabled={isBusy}
						>
							Cancel
						</Button>
						<Button
							type='button'
							variant='destructive'
							disabled={!note.trim() || isBusy}
							onClick={async () => {
								await onReview?.({ decision: 'REJECT', note: note.trim() });
								setRejectOpen(false);
								setNote('');
							}}
						>
							{isBusy && <Loader2 className='mr-2 size-4 animate-spin' />}
							Reject
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
