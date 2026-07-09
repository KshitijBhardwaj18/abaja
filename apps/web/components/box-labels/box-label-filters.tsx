'use client';

import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';

interface BoxLabelFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
}

export function BoxLabelFilters({
	search,
	onSearchChange,
}: BoxLabelFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-80'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by code, ref number or description'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
		</div>
	);
}
