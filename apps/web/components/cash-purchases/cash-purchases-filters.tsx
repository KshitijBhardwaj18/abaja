'use client';

import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { Search } from 'lucide-react';
import { useAllOrganisationsQuery, useAllUsersQuery } from '@/queries';

interface CashPurchasesFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	organisationId: string[];
	onOrganisationChange: (value: string[]) => void;
	handlerId: string[];
	onHandlerChange: (value: string[]) => void;
}

export function CashPurchasesFilters({
	search,
	onSearchChange,
	organisationId,
	onOrganisationChange,
	handlerId,
	onHandlerChange,
}: CashPurchasesFiltersProps) {
	const { data: organisations = [] } = useAllOrganisationsQuery();
	const { data: users = [] } = useAllUsersQuery();

	const orgOptions = organisations.map((o) => ({
		label: o.name,
		value: o.id,
	}));

	const handlerOptions = users.map((u) => ({ label: u.name, value: u.id }));

	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-72'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search by number or receipt'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
			<div className='w-48'>
				<MultiSelect
					key={organisationId.length === 0 ? 'empty' : 'has-value'}
					options={orgOptions}
					defaultValue={organisationId}
					onValueChange={onOrganisationChange}
					placeholder='Organisation'
					compact
					maxCount={1}
					className='w-full'
				/>
			</div>
			<div className='w-48'>
				<MultiSelect
					key={handlerId.length === 0 ? 'empty' : 'has-value'}
					options={handlerOptions}
					defaultValue={handlerId}
					onValueChange={onHandlerChange}
					placeholder='Handler'
					compact
					maxCount={1}
					className='w-full'
				/>
			</div>
		</div>
	);
}
