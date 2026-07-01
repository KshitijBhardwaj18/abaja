'use client';

import { COUNTRIES, SUPPLIER_ONBOARDING_STATUS_OPTIONS } from '@repo/constants';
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
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllCategoriesQuery } from '@/queries';

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
	label: c.name,
	value: c.code,
}));

interface SuppliersFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	statusFilter: string;
	onStatusFilterChange: (value: string) => void;
	categoryFilter: string[];
	onCategoryFilterChange: (value: string[]) => void;
	countryFilter: string;
	onCountryFilterChange: (value: string) => void;
}

export function SuppliersFilters({
	search,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
	categoryFilter,
	onCategoryFilterChange,
	countryFilter,
	onCountryFilterChange,
}: SuppliersFiltersProps) {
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
					placeholder='Search name, code, contact...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<Select value={statusFilter} onValueChange={onStatusFilterChange}>
				<SelectTrigger className='w-40'>
					<SelectValue placeholder='All statuses' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='ALL'>All statuses</SelectItem>
					{SUPPLIER_ONBOARDING_STATUS_OPTIONS.map((s) => (
						<SelectItem key={s.value} value={s.value}>
							{s.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			<MultiSelect
				options={categoryOptions}
				onValueChange={onCategoryFilterChange}
				defaultValue={categoryFilter}
				className='w-fit min-w-40 min-h-9 h-9 dark:bg-input/30 max-w-xl'
				placeholder={isCategoriesLoading ? 'Loading...' : 'All categories'}
				maxCount={1}
				compact
			/>

			<div className='w-48'>
				<SearchableSelect
					options={[{ label: 'All countries', value: '' }, ...COUNTRY_OPTIONS]}
					value={countryFilter}
					onChange={onCountryFilterChange}
					placeholder='All countries'
					searchPlaceholder='Search country...'
					emptyMessage='No country found.'
				/>
			</div>
		</div>
	);
}
