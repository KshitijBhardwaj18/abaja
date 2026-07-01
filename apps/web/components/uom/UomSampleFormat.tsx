'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'UOM',
		tooltip: 'Unique UOM code (required).',
		sampleValue: 'PCS',
	},
	{
		header: 'UOM Desc.',
		tooltip: 'Description of the unit of measure (required).',
		sampleValue: 'Pieces',
	},
	{
		header: 'UOM Class',
		tooltip:
			'Classification of the UOM, e.g. QUANTITY, PACKAGING, WEIGHT (optional).',
		sampleValue: 'QUANTITY',
	},
	{
		header: 'UOM Class Desc.',
		tooltip: 'Description of the UOM class (optional).',
		sampleValue: 'Quantity Units',
	},
];

export const UomSampleFormat = ({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) => {
	return (
		<SampleFormatLayout
			open={open}
			onOpenChange={onOpenChange}
			columns={COLUMNS}
			instructions={
				<div className='space-y-2 text-sm text-muted-foreground'>
					<p>
						- Records are matched by <strong>UOM</strong> code. If a match is
						found, the record is updated; otherwise a new record is created.
					</p>
					<p>
						- <strong>UOM</strong> and <strong>UOM Desc.</strong> are required
						fields.
					</p>
				</div>
			}
		/>
	);
};
