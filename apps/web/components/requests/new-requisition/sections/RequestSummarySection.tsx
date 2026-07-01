'use client';

import type { CreateRequisitionInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { type Control, useWatch } from 'react-hook-form';

interface RequestSummarySectionProps {
	control: Control<CreateRequisitionInput>;
	attachmentCount: number;
}

export function RequestSummarySection({
	control,
	attachmentCount,
}: RequestSummarySectionProps) {
	const departmentId = useWatch({ control, name: 'departmentId' });
	const lines = useWatch({ control, name: 'lines' });
	const lineCount = lines?.length ?? 0;

	return (
		<Card>
			<CardHeader className='pt-4 pb-2 border-b'>
				<CardTitle className='text-sm font-semibold'>Request summary</CardTitle>
				<p className='text-xs text-muted-foreground'>
					A live snapshot of what you&apos;re about to submit.
				</p>
			</CardHeader>
			<CardContent className='py-4'>
				<div className='flex items-center justify-between text-sm'>
					<div className='flex items-center gap-2'>
						<span className='text-muted-foreground'>Department</span>
						<span className='font-medium'>
							{departmentId || 'No department yet'}
						</span>
					</div>
					<div className='flex items-center gap-2'>
						<span className='text-muted-foreground'>Lines</span>
						<span className='font-medium'>
							{lineCount} {lineCount === 1 ? 'line' : 'lines'}
						</span>
					</div>
					<div className='flex items-center gap-2'>
						<span className='text-muted-foreground'>Attachments</span>
						<span className='font-medium'>
							{attachmentCount === 0 ? 'None' : attachmentCount}
						</span>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
