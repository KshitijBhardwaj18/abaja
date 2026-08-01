'use client';

import { ItemTypeEnum } from '@repo/enums';
import { SampleFormatLayout } from '@/components/general/SampleFormatLayout';

const COMMON_COLUMNS = [
	{
		header: 'Code',
		tooltip:
			'Item/Service code. If provided and matches an existing record, it will be updated. If omitted, a new code is auto-generated.',
		sampleValue: 'ITM-0001',
	},
	{
		header: 'Name',
		tooltip: 'Name (required).',
		sampleValue: 'AC annual maintenance',
	},
	{
		header: 'Category Code',
		tooltip: 'Category code - must match an existing category (required).',
		sampleValue: 'PACK-MAT',
	},
];

const ITEM_ONLY_COLUMNS = [
	{
		header: 'UOM',
		tooltip: 'Unit of measure code (required for items).',
		sampleValue: 'UNIT',
	},
	{
		header: 'HS Code',
		tooltip: 'Harmonised System code.',
		sampleValue: '4819.10',
	},
];

const TAIL_COLUMNS = [
	{
		header: 'Description',
		tooltip: 'Full description.',
		sampleValue: 'Full spec the way a supplier would understand it',
	},
	{
		header: 'Status',
		tooltip: 'ACTIVE or INACTIVE. Defaults to ACTIVE if omitted.',
		sampleValue: 'ACTIVE',
	},
	{
		header: 'Sites',
		tooltip:
			'Comma-separated site codes to link to this item. Must match existing site codes.',
		sampleValue: 'SITE-001, SITE-002',
	},
];

export function ItemsSampleFormat({
	variant,
	open,
	onOpenChange,
}: {
	variant: ItemTypeEnum;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const isItem = variant === ItemTypeEnum.ITEM;
	const columns = isItem
		? [...COMMON_COLUMNS, ...ITEM_ONLY_COLUMNS, ...TAIL_COLUMNS]
		: [...COMMON_COLUMNS, ...TAIL_COLUMNS];

	return (
		<SampleFormatLayout
			open={open}
			onOpenChange={onOpenChange}
			columns={columns}
			instructions={
				<div className='space-y-2 text-sm text-muted-foreground'>
					<p>
						- If <strong>Code</strong> is provided, records are matched by code
						first. Otherwise, matched by <strong>Name</strong> +{' '}
						<strong>Category Code</strong>. If a match is found, the record is
						updated; otherwise a new record is created.
					</p>
					<p>
						- <strong>Category Code</strong> must match an existing category
						code exactly (case-insensitive).
					</p>
					{isItem && (
						<p>
							- <strong>UOM</strong> must match an existing unit of measure
							code.
						</p>
					)}
					<p>
						- <strong>Sites</strong> is optional. Provide comma-separated site
						codes to link the item to specific sites.
					</p>
				</div>
			}
		/>
	);
}
