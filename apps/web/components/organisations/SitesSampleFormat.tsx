'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Site Code',
		tooltip:
			'Site code. If provided and matches an existing site, the name will be updated. If omitted, a code is auto-generated.',
		sampleValue: 'ORG-WH',
	},
	{
		header: 'Site Name',
		tooltip: 'Name of the site (required).',
		sampleValue: 'Warehouse A',
	},
	{
		header: 'Org Code',
		tooltip:
			'Organisation code - must match an existing organisation (required). Rows with invalid org codes are skipped.',
		sampleValue: 'ORG-001',
	},
];

export function SitesSampleFormat({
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
						- If <strong>Site Code</strong> is provided and matches an existing
						site, the site name will be updated.
					</p>
					<p>
						- If <strong>Site Code</strong> is blank, a new site is created with
						an auto-generated code.
					</p>
					<p>
						- <strong>Org Code</strong> must match an existing organisation.
						Rows with invalid codes are skipped.
					</p>
					<p>
						- All imported sites are created with <strong>inactive</strong>{' '}
						status by default.
					</p>
				</div>
			}
		/>
	);
}
