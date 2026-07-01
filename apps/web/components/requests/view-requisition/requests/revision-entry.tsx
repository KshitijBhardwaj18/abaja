import { formatDateTime } from '@repo/utils';
import { getDecisionDisplay } from '@/components/shared/approval-decision-config';

interface RevisionEntryProps {
	name: string;
	comment: string;
	date?: string | Date | null;
	type?: string | null;
}

export function RevisionEntry({
	name,
	comment,
	date,
	type,
}: RevisionEntryProps) {
	const display = getDecisionDisplay(type);

	return (
		<div className='rounded-lg border border-border/60 p-4'>
			<div className='flex items-start justify-between'>
				<div>
					<p className='text-sm font-semibold'>{name}</p>
					<p className='text-sm mt-1'>{comment}</p>
					{type && (
						<p className='text-[11px] uppercase tracking-wide text-muted-foreground mt-2'>
							{display.label}
						</p>
					)}
				</div>
				{date && (
					<p className='text-xs text-muted-foreground whitespace-nowrap'>
						{formatDateTime(date)}
					</p>
				)}
			</div>
		</div>
	);
}
