'use client';

import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';

interface ContainerTypesFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
}

export function ContainerTypesFilters({
	search,
	onSearchChange,
}: ContainerTypesFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-72'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by type or description'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
		</div>
	);
}
