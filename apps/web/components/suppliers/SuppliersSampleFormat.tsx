'use client';

import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COLUMNS = [
	{
		header: 'Supplier',
		tooltip: 'Supplier company name (required).',
		sampleValue: 'ACME Pumps LLC',
	},
	{
		header: 'Email',
		tooltip: 'Supplier contact email - used to invite them (required).',
		sampleValue: 'contact@acmepumps.com',
	},
	{
		header: 'Types',
		tooltip:
			'One or more of MANUFACTURER, DISTRIBUTOR, TRADER, SERVICE_PROVIDER, CONTRACTOR, AGENT, CLEARING_AND_FREIGHT_FORWARDING - comma-separated (required).',
		sampleValue: 'MANUFACTURER,DISTRIBUTOR',
	},
	{
		header: 'Country',
		tooltip: 'Supplier country (required).',
		sampleValue: 'Oman',
	},
	{
		header: 'Categories',
		tooltip:
			'Comma-separated category codes to link to this supplier. Must match existing category codes. Optional.',
		sampleValue: 'PACK-MAT, ELEC',
	},
];

export function SuppliersSampleFormat({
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
						- Records are matched by <strong>Email</strong>. New suppliers are
						created and sent an onboarding invite, exactly as with "Add
						Supplier". Rows with an email that already exists are skipped.
					</p>
					<p>
						- <strong>Types</strong> must be a comma-separated list of valid
						supplier types.
					</p>
					<p>
						- <strong>Categories</strong> is optional. Provide comma-separated
						category codes to link the supplier to categories. Invalid codes are
						skipped.
					</p>
				</div>
			}
		/>
	);
}
