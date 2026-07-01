'use client';

import { UOM_CLASSES } from '@repo/constants';
import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';
import SearchableSelect from '@/components/general/SearchableSelect';

const CLASS_OPTIONS = [
	{ label: 'All Classes', value: 'ALL' },
	...UOM_CLASSES.map((cls) => ({
		label: cls.label,
		value: cls.value,
	})),
];

interface UomFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	classFilter: string;
	onClassFilterChange: (value: string) => void;
}

export function UomFilters({
	search,
	onSearchChange,
	classFilter,
	onClassFilterChange,
}: UomFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search code or name'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<div className='w-48'>
				<SearchableSelect
					options={CLASS_OPTIONS}
					value={classFilter}
					onChange={onClassFilterChange}
					placeholder='All Classes'
					searchPlaceholder='Search classes...'
					emptyMessage='No class found.'
				/>
			</div>
		</div>
	);
}
