'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'Unique carton code (required).',
		sampleValue: '1CTN5PLY',
	},
	{
		header: 'Name',
		tooltip: 'Carton name.',
		sampleValue: 'Shipper Carton 5-ply',
	},
	{
		header: 'Organisation Code',
		tooltip:
			'Organisation code — must match an existing organisation (required).',
		sampleValue: 'OAG',
	},
	{
		header: 'Category Code',
		tooltip: 'Category code — must match an existing category.',
		sampleValue: 'PACK-MAT',
	},
	{
		header: 'Description',
		tooltip: 'Full description of the carton.',
		sampleValue: 'RSC shipper carton, printed (Ketchup 12x1kg)',
	},
	{
		header: 'Box Type',
		tooltip: 'Box construction type (e.g. RSC, Die-cut tray).',
		sampleValue: 'RSC',
	},
	{
		header: 'Top Liner',
		tooltip: 'Top liner material (e.g. kraft, white).',
		sampleValue: 'kraft',
	},
	{
		header: 'Flute Type',
		tooltip: 'Flute profile (e.g. A, B, BC).',
		sampleValue: 'BC',
	},
	{ header: 'Ply Count', tooltip: 'Number of plies.', sampleValue: '5' },
	{
		header: 'Print Finish',
		tooltip: 'Print finish (e.g. flexo, offset).',
		sampleValue: 'flexo',
	},
	{ header: 'GSM', tooltip: 'Grams per square metre.', sampleValue: '1200' },
	{
		header: 'Length (mm)',
		tooltip: 'Internal length in millimetres.',
		sampleValue: '400',
	},
	{
		header: 'Width (mm)',
		tooltip: 'Internal width in millimetres.',
		sampleValue: '300',
	},
	{
		header: 'Height (mm)',
		tooltip: 'Internal height in millimetres.',
		sampleValue: '250',
	},
	{ header: 'UOM', tooltip: 'Unit of measure code.', sampleValue: 'CTN' },
	{
		header: 'Status',
		tooltip: 'ACTIVE or INACTIVE. Defaults to ACTIVE if omitted.',
		sampleValue: 'ACTIVE',
	},
];

export function CartonsSampleFormat({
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
						- <strong>Organisation Code</strong> must match an existing
						organisation code exactly (case-insensitive).
					</p>
					<p>
						- <strong>Category Code</strong> must match an existing category
						code exactly (case-insensitive), or leave blank.
					</p>
				</div>
			}
		/>
	);
}
