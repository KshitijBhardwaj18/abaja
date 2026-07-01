'use client';

import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';
import SearchableSelect from '@/components/general/SearchableSelect';
import { REQUISITION_STATUS_CONFIG } from './requisition-status-config';

const STATUS_OPTIONS = [
	{ value: 'ALL', label: 'All statuses' },
	...Object.entries(REQUISITION_STATUS_CONFIG).map(([value, cfg]) => ({
		value,
		label: cfg.label,
	})),
];

interface RequestsFiltersProps {
	search: string;
	onSearchChange: (v: string) => void;
	statusFilter: string;
	onStatusFilterChange: (v: string) => void;
}

export function RequestsFilters({
	search,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
}: RequestsFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search number, category, requester...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<div className='w-52'>
				<SearchableSelect
					options={STATUS_OPTIONS}
					value={statusFilter}
					onChange={onStatusFilterChange}
					placeholder='All statuses'
					searchPlaceholder='Search statuses...'
					emptyMessage='No statuses found.'
				/>
			</div>
		</div>
	);
}
