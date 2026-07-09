'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'Unique organisation code (required).',
		sampleValue: 'OAG',
	},
	{
		header: 'Organisation',
		tooltip: 'Organisation name (required).',
		sampleValue: 'Oman Agro Industries LLC',
	},
	{
		header: 'ISO Form',
		tooltip: 'ISO form number.',
		sampleValue: 'ISO-4521',
	},
	{
		header: 'Address',
		tooltip: 'Registered address.',
		sampleValue: 'PO Box 123, Muscat, Oman',
	},
	{
		header: 'Status',
		tooltip: 'ACTIVE or INACTIVE. Defaults to ACTIVE if omitted.',
		sampleValue: 'ACTIVE',
	},
];

export function OrganisationsSampleFormat({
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
						- Factory Manager approval and categories are not set via import —
						edit the organisation afterwards to configure those.
					</p>
				</div>
			}
		/>
	);
}
