import { formatDateTime } from '@repo/utils';
import { getDecisionDisplay } from '@/components/shared/approval-decision-config';
import { StatusPill } from '@/components/shared/status-pill';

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
			<StatusPill
				label={display.label}
				dot={display.color}
				bg={display.bg}
				border={display.border}
				className='shrink-0'
			/>
		</div>
	);
}
