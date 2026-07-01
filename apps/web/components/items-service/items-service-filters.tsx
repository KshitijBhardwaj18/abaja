'use client';

import { ItemTypeEnum } from '@repo/enums';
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

interface ItemsServiceFiltersProps {
	variant: ItemTypeEnum;
	search: string;
	onSearchChange: (value: string) => void;
	categoryFilter: string[];
	onCategoryFilterChange: (value: string[]) => void;
	statusFilter: string;
	onStatusFilterChange: (value: string) => void;
}

export function ItemsServiceFilters({
	variant,
	search,
	onSearchChange,
	categoryFilter,
	onCategoryFilterChange,
	statusFilter,
	onStatusFilterChange,
}: ItemsServiceFiltersProps) {
	const isItem = variant === ItemTypeEnum.ITEM;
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
					placeholder={
						isItem ? 'Search item, code, HS code, UoM...' : 'Search services...'
					}
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<MultiSelect
				options={categoryOptions}
				onValueChange={onCategoryFilterChange}
				defaultValue={categoryFilter}
				className='w-fit min-w-40 min-h-9 h-9 dark:bg-input/30 max-w-xl'
				placeholder={isCategoriesLoading ? 'Loading...' : 'All categories'}
				maxCount={1}
				compact
			/>

			<Select value={statusFilter} onValueChange={onStatusFilterChange}>
				<SelectTrigger className='w-36'>
					<SelectValue placeholder='All statuses' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='ALL'>All statuses</SelectItem>
					<SelectItem value='APPROVED'>Approved</SelectItem>
					<SelectItem value='PENDING_APPROVAL'>Pending</SelectItem>
					<SelectItem value='REJECTED'>Rejected</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);
}
