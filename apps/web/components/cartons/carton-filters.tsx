'use client';

import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Search } from 'lucide-react';
import { CARTON_STATUS_OPTIONS } from './carton-status-config';

const ALL = 'ALL';

interface CartonFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	statusFilter: string;
	onStatusFilterChange: (value: string) => void;
}

export function CartonFilters({
	search,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
}: CartonFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-80'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by code, name or box type'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<Select value={statusFilter} onValueChange={onStatusFilterChange}>
				<SelectTrigger className='w-44 bg-background'>
					<SelectValue placeholder='All statuses' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={ALL}>All statuses</SelectItem>
					{CARTON_STATUS_OPTIONS.map((s) => (
						<SelectItem key={s.value} value={s.value}>
							{s.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
}
