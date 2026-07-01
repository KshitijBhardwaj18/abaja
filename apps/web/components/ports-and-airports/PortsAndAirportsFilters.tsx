'use client';

import { COUNTRIES } from '@repo/constants';
import { PortAndAirportTypeEnum } from '@repo/enums';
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

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
	label: c.name,
	value: c.name,
}));

interface PortsAndAirportsFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	typeFilter: string;
	onTypeFilterChange: (value: string) => void;
	countryFilter: string[];
	onCountryFilterChange: (value: string[]) => void;
}

export function PortsAndAirportsFilters({
	search,
	onSearchChange,
	typeFilter,
	onTypeFilterChange,
	countryFilter,
	onCountryFilterChange,
}: PortsAndAirportsFiltersProps) {
	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search ports & airports...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<Select value={typeFilter} onValueChange={onTypeFilterChange}>
				<SelectTrigger className='w-36'>
					<SelectValue placeholder='Sea & air' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='ALL'>Sea & air</SelectItem>
					<SelectItem value={PortAndAirportTypeEnum.PORT}>Sea ports</SelectItem>
					<SelectItem value={PortAndAirportTypeEnum.AIRPORT}>
						Airports
					</SelectItem>
				</SelectContent>
			</Select>

			<MultiSelect
				options={COUNTRY_OPTIONS}
				onValueChange={onCountryFilterChange}
				defaultValue={countryFilter}
				className='w-fit min-h-9 h-9 dark:bg-input/30'
				placeholder='All countries'
				maxCount={1}
				compact
			/>
		</div>
	);
}
