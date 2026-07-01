'use client';

import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Search } from 'lucide-react';
import { useMemo } from 'react';
import { useAllCategoriesQuery } from '@/queries';

interface OrganisationsFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	fmFilter: string;
	onFmFilterChange: (value: string) => void;
	categoryFilter: string[];
	onCategoryFilterChange: (value: string[]) => void;
}

export function OrganisationsFilters({
	search,
	onSearchChange,
	fmFilter,
	onFmFilterChange,
	categoryFilter,
	onCategoryFilterChange,
}: OrganisationsFiltersProps) {
	const { data: categories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();

	const categoryOptions = useMemo(
		() => categories.map((c) => ({ label: c.name, value: c.id })),
		[categories]
	);

	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search organisations...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<Select value={fmFilter} onValueChange={onFmFilterChange}>
				<SelectTrigger className='w-48 bg-background'>
					<SelectValue placeholder='All organisations' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='ALL'>All organisations</SelectItem>
					<SelectItem value='true'>FM approval required</SelectItem>
					<SelectItem value='false'>No FM gate</SelectItem>
				</SelectContent>
			</Select>

			<MultiSelect
				options={categoryOptions}
				onValueChange={onCategoryFilterChange}
				defaultValue={categoryFilter}
				className='w-fit min-w-48 min-h-9 h-9 dark:bg-input/30 max-w-xl'
				placeholder={isCategoriesLoading ? 'Loading...' : 'All categories'}
				maxCount={1}
				compact
			/>
		</div>
	);
}
