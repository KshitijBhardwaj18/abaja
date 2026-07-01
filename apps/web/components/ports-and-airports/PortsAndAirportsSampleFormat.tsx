'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip:
			'Unique location code - UN/LOCODE for ports, IATA for airports (required).',
		sampleValue: 'OMMCT',
	},
	{
		header: 'Name',
		tooltip: 'Name of the port or airport (required).',
		sampleValue: 'Port Sultan Qaboos',
	},
	{
		header: 'Type',
		tooltip: 'PORT or AIRPORT (required).',
		sampleValue: 'PORT',
	},
	{
		header: 'City',
		tooltip: 'City where the port/airport is located (optional).',
		sampleValue: 'Muscat',
	},
	{
		header: 'Country',
		tooltip: 'Country where the port/airport is located (optional).',
		sampleValue: 'Oman',
	},
];

export const PortsAndAirportsSampleFormat = ({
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
						- Records are matched by <strong>Code</strong>. If a match is found,
						the record is updated; otherwise a new record is created.
					</p>
					<p>
						- <strong>Code</strong>, <strong>Name</strong>, and{' '}
						<strong>Type</strong> are required fields.
					</p>
					<p>
						- <strong>Type</strong> must be either PORT or AIRPORT.
					</p>
				</div>
			}
		/>
	);
};
