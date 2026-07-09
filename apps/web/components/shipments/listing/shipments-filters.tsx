'use client';

import {
	FREIGHT_STATUS_OPTIONS,
	MODE_OF_TRANSPORT_OPTIONS,
} from '@repo/constants';
import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';
import SearchableSelect from '@/components/general/SearchableSelect';

const STATUS_OPTIONS = FREIGHT_STATUS_OPTIONS.map((o) => ({
	value: o.value,
	label: o.label,
}));

interface ShipmentsFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	modeOfTransport?: string;
	onModeOfTransportChange: (value: string | undefined) => void;
	status?: string;
	onStatusChange: (value: string | undefined) => void;
}

export function ShipmentsFilters({
	search,
	onSearchChange,
	modeOfTransport,
	onModeOfTransportChange,
	status,
	onStatusChange,
}: ShipmentsFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-72'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by request or PO number'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<div className='w-48'>
				<SearchableSelect
					options={[
						{ value: '__all__', label: 'All modes' },
						...MODE_OF_TRANSPORT_OPTIONS,
					]}
					value={modeOfTransport ?? '__all__'}
					onChange={(v) =>
						onModeOfTransportChange(v === '__all__' ? undefined : v)
					}
					placeholder='Mode of transport'
					searchPlaceholder='Search mode...'
				/>
			</div>

			<div className='w-48'>
				<SearchableSelect
					options={[
						{ value: '__all__', label: 'All statuses' },
						...STATUS_OPTIONS,
					]}
					value={status ?? '__all__'}
					onChange={(v) => onStatusChange(v === '__all__' ? undefined : v)}
					placeholder='Status'
					searchPlaceholder='Search status...'
				/>
			</div>
		</div>
	);
}
