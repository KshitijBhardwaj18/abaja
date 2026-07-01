'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'IATA airline code (required, max 3 characters).',
		sampleValue: 'WY',
	},
	{
		header: 'Airline',
		tooltip: 'Airline name (required).',
		sampleValue: 'Oman Air',
	},
	{
		header: 'Country',
		tooltip: 'Country of the airline (optional).',
		sampleValue: 'Oman',
	},
];

export function AirlinesSampleFormat({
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
						- <strong>Code</strong> and <strong>Airline</strong> are required
						fields.
					</p>
				</div>
			}
		/>
	);
}
