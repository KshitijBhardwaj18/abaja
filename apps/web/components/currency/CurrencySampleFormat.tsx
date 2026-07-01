'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'ISO Currency Code',
		tooltip: 'Unique ISO currency code (required).',
		sampleValue: 'OMR',
	},
	{
		header: 'Numeric ISO Currency Code',
		tooltip: 'Numeric ISO code for the currency (optional).',
		sampleValue: '512',
	},
	{
		header: 'Currency Name',
		tooltip: 'Name of the currency (required).',
		sampleValue: 'Omani Rial',
	},
	{
		header: 'Country / Region',
		tooltip: 'Country or region the currency belongs to (optional).',
		sampleValue: 'Oman',
	},
	{
		header: 'Currency Symbol',
		tooltip: 'Symbol for the currency, e.g. $, € (optional).',
		sampleValue: 'ر.ع.',
	},
];

export const CurrencySampleFormat = ({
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
						- Records are matched by <strong>ISO Currency Code</strong>. If a
						match is found, the record is updated; otherwise a new record is
						created.
					</p>
					<p>
						- <strong>ISO Currency Code</strong> and{' '}
						<strong>Currency Name</strong> are required fields.
					</p>
				</div>
			}
		/>
	);
};
