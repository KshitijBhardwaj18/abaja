'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Shipment Type',
		tooltip: 'Shipment/container type name (required).',
		sampleValue: "1 x 20' GP",
	},
	{
		header: 'Description',
		tooltip: 'Description of the container type (optional).',
		sampleValue: '20 Feet General Purpose Container',
	},
];

export function ContainerTypesSampleFormat({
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
						- Records are matched by <strong>Shipment Type</strong>{' '}
						(case-insensitive). If a match is found, the record is updated;
						otherwise a new record is created.
					</p>
					<p>
						- <strong>Shipment Type</strong> is a required field.
					</p>
				</div>
			}
		/>
	);
}
