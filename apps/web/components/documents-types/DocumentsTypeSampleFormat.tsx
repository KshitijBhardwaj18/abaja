'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Name',
		tooltip: 'Document type name (required).',
		sampleValue: 'Invoice',
	},
	{
		header: 'Description',
		tooltip: 'Description of the document type (optional).',
		sampleValue: 'Commercial invoice for goods shipped',
	},
];

export function DocumentsTypeSampleFormat({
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
						- Records are matched by <strong>Name</strong> (case-insensitive).
						If a match is found, the record is updated; otherwise a new record
						is created.
					</p>
					<p>
						- <strong>Name</strong> is a required field.
					</p>
				</div>
			}
		/>
	);
}
