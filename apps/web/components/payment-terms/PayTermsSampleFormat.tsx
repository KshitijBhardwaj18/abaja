'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'Unique payment term code (required).',
		sampleValue: 'T-30',
	},
	{
		header: 'Description',
		tooltip: 'Description of the payment term (required).',
		sampleValue: '30 days from supplier invoice date',
	},
];

export function PayTermsSampleFormat({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	return (
		<SampleFormatLayout
			open={open}
			onOpenChange={onOpenChange}
			columns={COLUMNS}
			instructions={
				<div className='space-y-2 text-sm text-muted-foreground'>
					<p>
						- Records are matched by <strong>Code</strong>. If a match is found,
						the record is updated; otherwise a new record is created.
					</p>
					<p>
						- <strong>Code</strong> and <strong>Description</strong> are
						required fields.
					</p>
				</div>
			}
		/>
	);
}
