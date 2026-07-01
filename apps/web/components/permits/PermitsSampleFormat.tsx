'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Organisation',
		tooltip: 'Organisation name (required).',
		sampleValue: 'Oman Agro Industries LLC',
	},
	{
		header: 'HS Code',
		tooltip: 'Harmonised System code (required).',
		sampleValue: '8414.10.0099',
	},
	{
		header: 'Permit Number',
		tooltip: 'Permit or exemption reference number (required).',
		sampleValue: 'MCI/2024/1234',
	},
	{
		header: 'Item Description',
		tooltip: 'Full item description as on the permit (required).',
		sampleValue: 'Other vacuum pumps',
	},
	{
		header: 'Trade Name',
		tooltip: 'Brand or trade name (required).',
		sampleValue: 'ACME Pumps',
	},
	{
		header: 'Manufacturer',
		tooltip: 'Manufacturer name (required).',
		sampleValue: 'ACME Corp',
	},
	{
		header: 'Original Qty',
		tooltip: 'Original permitted quantity (required).',
		sampleValue: '100',
	},
	{
		header: 'Original UOM',
		tooltip: 'Unit of measure for original quantity.',
		sampleValue: 'UNIT',
	},
	{
		header: 'Available Qty',
		tooltip: 'Remaining available quantity.',
		sampleValue: '80',
	},
	{
		header: 'Available UOM',
		tooltip: 'Unit of measure for available quantity.',
		sampleValue: 'UNIT',
	},
	{
		header: 'Expiry Date',
		tooltip: 'Permit expiry date (YYYY-MM-DD).',
		sampleValue: '2026-12-31',
	},
	{ header: 'Notes', tooltip: 'Optional notes.', sampleValue: '' },
];

export function PermitsSampleFormat({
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
						- Records are matched by <strong>Organisation</strong> +{' '}
						<strong>HS Code</strong> + <strong>Permit Number</strong>. If a
						match is found, the record is updated; otherwise a new record is
						created.
					</p>
					<p>
						- <strong>Organisation</strong> must match an existing organisation
						name exactly (case-insensitive).
					</p>
					<p>
						- <strong>Expiry Date</strong> should be in YYYY-MM-DD format.
					</p>
				</div>
			}
		/>
	);
}
