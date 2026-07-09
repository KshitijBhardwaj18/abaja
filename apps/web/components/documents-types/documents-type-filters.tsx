'use client';

import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';

interface DocumentsTypeFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
}

export function DocumentsTypeFilters({
	search,
	onSearchChange,
}: DocumentsTypeFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-72'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by name'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
		</div>
	);
}
