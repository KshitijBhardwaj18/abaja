import { formatDateTime } from '@repo/utils';
import { getDecisionDisplay } from '@/components/shared/approval-decision-config';

interface ApprovalRowProps {
	stepLabel: string;
	name?: string | null;
	organisation?: string | null;
	decision?: string | null;
	comments?: string | null;
	actionAt?: string | Date | null;
	skipped?: boolean;
}

export function ApprovalRow({
	stepLabel,
	name,
	organisation,
	decision,
	comments,
	actionAt,
	skipped = false,
}: ApprovalRowProps) {
	const display = getDecisionDisplay(decision, skipped);

	return (
		<div className='flex items-start justify-between py-3'>
			<div>
				<p className='text-sm'>
					<span className='font-semibold'>{stepLabel}</span>
					<span className='text-muted-foreground ml-2'>{name}</span>
				</p>
				{skipped && !decision && organisation && (
					<p className='text-xs text-muted-foreground'>
						{organisation} not required {stepLabel} approval.
					</p>
				)}
				{comments && (
					<p className='text-sm text-muted-foreground'>{comments}</p>
				)}
				{actionAt && (
					<p className='text-xs text-muted-foreground'>
						{formatDateTime(actionAt)}
					</p>
				)}
			</div>
			<div className='flex items-center gap-1.5 shrink-0'>
				<span className={`inline-block size-2 rounded-full ${display.color}`} />
				<span className='text-sm'>{display.label}</span>
			</div>
		</div>
	);
}
