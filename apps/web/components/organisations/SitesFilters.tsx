'use client';

import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';

interface SitesFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
}

export function SitesFilters({ search, onSearchChange }: SitesFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search sites...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
		</div>
	);
}
