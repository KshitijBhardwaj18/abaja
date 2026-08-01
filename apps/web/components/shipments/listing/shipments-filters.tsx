'use client';

import {
	FREIGHT_STATUS_OPTIONS,
	MODE_OF_TRANSPORT_OPTIONS,
} from '@repo/constants';
import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { Search } from 'lucide-react';

const STATUS_OPTIONS = FREIGHT_STATUS_OPTIONS.map((o) => ({
	value: o.value,
	label: o.label,
}));

interface ShipmentsFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	modeOfTransport: string[];
	onModeOfTransportChange: (value: string[]) => void;
	status: string[];
	onStatusChange: (value: string[]) => void;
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
				<MultiSelect
					key={modeOfTransport.length === 0 ? 'empty' : 'has-value'}
					options={[...MODE_OF_TRANSPORT_OPTIONS]}
					defaultValue={modeOfTransport}
					onValueChange={onModeOfTransportChange}
					placeholder='Mode of transport'
					compact
					maxCount={1}
					className='w-full'
				/>
			</div>

			<div className='w-48'>
				<MultiSelect
					key={status.length === 0 ? 'empty' : 'has-value'}
					options={STATUS_OPTIONS}
					defaultValue={status}
					onValueChange={onStatusChange}
					placeholder='Status'
					compact
					maxCount={1}
					className='w-full'
				/>
			</div>
		</div>
	);
}
