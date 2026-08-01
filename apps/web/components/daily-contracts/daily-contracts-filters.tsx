'use client';

import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import { Search } from 'lucide-react';
import { useAllSuppliersQuery } from '@/queries';

interface DailyContractsFiltersProps {
	search: string;
	onSearchChange: (value: string) => void;
	supplierId: string[];
	onSupplierChange: (value: string[]) => void;
}

export function DailyContractsFilters({
	search,
	onSearchChange,
	supplierId,
	onSupplierChange,
}: DailyContractsFiltersProps) {
	const { data: suppliers = [] } = useAllSuppliersQuery();

	const supplierOptions = suppliers.map((s) => ({
		label: s.name,
		value: s.id,
	}));

	return (
		<div className='flex items-center gap-3'>
			<div className='relative w-72'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search PO, supplier, org...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>
			<div className='w-48'>
				<MultiSelect
					key={supplierId.length === 0 ? 'empty' : 'has-value'}
					options={supplierOptions}
					defaultValue={supplierId}
					onValueChange={onSupplierChange}
					placeholder='Supplier'
					compact
					maxCount={1}
					className='w-full'
				/>
			</div>
		</div>
	);
}
