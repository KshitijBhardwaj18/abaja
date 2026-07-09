'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Code',
		tooltip: 'Unique category code (required).',
		sampleValue: 'PACK-MAT',
	},
	{
		header: 'Category',
		tooltip: 'Category name (required).',
		sampleValue: 'Packaging Materials',
	},
	{
		header: 'Description',
		tooltip: 'Optional description.',
		sampleValue: 'Cartons, labels and packing supplies',
	},
	{
		header: 'Status',
		tooltip: 'ACTIVE or INACTIVE. Defaults to ACTIVE if omitted.',
		sampleValue: 'ACTIVE',
	},
];

export function CategoriesSampleFormat({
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
				</div>
			}
		/>
	);
}
