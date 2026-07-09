'use client';

import type { LetterheadOrganisation } from '@repo/types';
import { Label } from '@repo/ui/components/label';
import Image from 'next/image';
import { useMemo } from 'react';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllOrganisationsQuery } from '@/queries';

type AssetField = 'headerUrl' | 'footerUrl' | 'stampUrl';

interface OrganisationAssetPickerProps {
	label: string;
	field: AssetField;
	value?: string | null;
	onChange: (organisationId: string | null) => void;
	square?: boolean;
}

export function OrganisationAssetPicker({
	label,
	field,
	value,
	onChange,
	square,
}: OrganisationAssetPickerProps) {
	const { data: organisations = [] } = useAllOrganisationsQuery();

	// Only organisations that actually have this asset uploaded show up here —
	// the list stays in sync automatically as new ones are added in
	// Organisation master data.
	const withAsset = useMemo(
		() => organisations.filter((o) => !!o[field]),
		[organisations, field]
	);

	const options = useMemo(
		() => [
			{ label: 'None', value: '' },
			...withAsset.map((o) => ({ label: o.name, value: o.id })),
		],
		[withAsset]
	);

	const selected = withAsset.find((o) => o.id === value) as
		| LetterheadOrganisation
		| undefined;
	const assetUrl = selected?.[field];

	return (
		<div className='space-y-2'>
			<Label>{label}</Label>
			<SearchableSelect
				options={options}
				value={value ?? ''}
				onChange={(val) => onChange(val || null)}
				placeholder={`Select ${label.toLowerCase()}`}
				searchPlaceholder='Search organisations...'
				className='w-full'
			/>
			{assetUrl && (
				<div
					className={
						square
							? 'rounded-lg border overflow-hidden bg-muted/30 size-28'
							: 'rounded-lg border overflow-hidden bg-muted/30'
					}
				>
					<Image
						src={assetUrl}
						alt={selected?.name ?? label}
						width={800}
						height={150}
						className={
							square
								? 'w-full h-full object-contain p-2'
								: 'w-full h-28 object-contain p-2'
						}
						unoptimized
					/>
				</div>
			)}
		</div>
	);
}

export function LetterheadPicker({
	value,
	onChange,
}: {
	value?: string | null;
	onChange: (organisationId: string | null) => void;
}) {
	return (
		<OrganisationAssetPicker
			label='Letterhead header'
			field='headerUrl'
			value={value}
			onChange={onChange}
		/>
	);
}
