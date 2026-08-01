'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PORTS_AIRPORTS_QUERY_KEY, usePortsAndAirportsQuery } from '@/queries';
import { PortsAndAirportsService } from '@/services/ports-and-airports.service';
import SearchableSelect from './SearchableSelect';

interface AirportPortSelectProps {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	searchPlaceholder?: string;
}

// Ports & airports is master data with thousands of rows - loading the whole
// table upfront (the old useAllPortsAndAirportsQuery + client-side filtering
// approach) meant mounting thousands of CommandItem DOM nodes on every open,
// which is what was actually slow (not the network request). This searches
// server-side as the user types instead, so the dropdown only ever renders a
// handful of results regardless of table size.
export function AirportPortSelect({
	value,
	onChange,
	placeholder,
	searchPlaceholder = 'Search...',
}: AirportPortSelectProps) {
	const [search, setSearch] = useState('');
	const [debouncedSearch] = useDebounce(search, 300);

	const { data: searchResults, isLoading } = usePortsAndAirportsQuery({
		page: 1,
		search: debouncedSearch || undefined,
		limit: 50,
	});

	// Independent lookup for the currently selected code, so the trigger
	// button always shows its "CODE - Name" label even when it falls outside
	// whatever the user is currently searching for (or hasn't searched yet).
	const { data: selectedResult } = useQuery({
		queryKey: PORTS_AIRPORTS_QUERY_KEY.list({
			page: 1,
			search: value,
			limit: 5,
		}),
		queryFn: () =>
			PortsAndAirportsService.getPaginated({
				page: 1,
				search: value,
				limit: 5,
			}),
		enabled: !!value,
	});

	const toOption = (p: { code: string; name: string }) => ({
		value: p.code,
		label: `${p.code} - ${p.name}`,
	});

	const selectedOption = (selectedResult?.data ?? []).find(
		(p) => p.code === value
	);
	const options = [
		...(selectedOption ? [toOption(selectedOption)] : []),
		...(searchResults?.data ?? [])
			.filter((p) => p.code !== value)
			.map(toOption),
	];

	return (
		<SearchableSelect
			options={options}
			value={value}
			onChange={onChange}
			placeholder={placeholder}
			searchPlaceholder={searchPlaceholder}
			isLoading={isLoading}
			search={search}
			onSearchChange={setSearch}
		/>
	);
}
