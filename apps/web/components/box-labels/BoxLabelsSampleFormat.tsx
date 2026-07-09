'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'Unique box/label code (required).',
		sampleValue: 'BL-001',
	},
	{
		header: 'Ref Number',
		tooltip: 'Reference number (required).',
		sampleValue: 'REF-2024-001',
	},
	{
		header: 'Description',
		tooltip: 'Full description of the box/label (required).',
		sampleValue: 'Ketchup 1kg retail box, 4-colour print',
	},
	{
		header: 'Size L',
		tooltip: 'Length dimension (optional integer).',
		sampleValue: '200',
	},
	{
		header: 'Size B',
		tooltip: 'Breadth dimension (optional integer).',
		sampleValue: '150',
	},
	{
		header: 'Size H',
		tooltip: 'Height dimension (optional integer).',
		sampleValue: '100',
	},
	{
		header: 'Colour',
		tooltip: 'Colour specification (optional).',
		sampleValue: 'Full colour',
	},
	{
		header: 'Board',
		tooltip: 'Board specification (optional).',
		sampleValue: 'GD2 300gsm',
	},
	{
		header: 'Status',
		tooltip: 'ACTIVE or INACTIVE. Defaults to ACTIVE if omitted.',
		sampleValue: 'ACTIVE',
	},
];

export function BoxLabelsSampleFormat({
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
						- <strong>Code</strong>, <strong>Ref Number</strong>, and{' '}
						<strong>Description</strong> are required.
					</p>
				</div>
			}
		/>
	);
}
