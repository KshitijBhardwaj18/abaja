'use client';

import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { MultiSelect } from '@repo/ui/components/multi-select';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { Filter, Search, X } from 'lucide-react';
import {
	type DateRange,
	DateRangeFilter,
} from '@/components/requests/date-range-filter';
import { BILLING_STATUS_CONFIG } from './billing-status-config';

const STATUS_OPTIONS = Object.entries(BILLING_STATUS_CONFIG).map(
	([value, cfg]) => ({
		value,
		label: cfg.label,
	})
);

interface BillingFiltersProps {
	search: string;
	onSearchChange: (v: string) => void;
	statusFilter: string[];
	onStatusFilterChange: (v: string[]) => void;
	supplierFilter: string[];
	onSupplierFilterChange: (v: string[]) => void;
	supplierOptions: { value: string; label: string }[];
	dateRange: DateRange;
	onDateRangeChange: (v: DateRange) => void;
	onClear: () => void;
}

export function BillingFilters({
	search,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
	supplierFilter,
	onSupplierFilterChange,
	supplierOptions,
	dateRange,
	onDateRangeChange,
	onClear,
}: BillingFiltersProps) {
	const popoverFilterCount =
		statusFilter.length +
		supplierFilter.length +
		(dateRange.from || dateRange.to ? 1 : 0);

	const hasActiveFilters = !!search || popoverFilterCount > 0;

	return (
		<div className='flex items-center gap-3 flex-wrap'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search PO, requisition or supplier...'
					value={search}
					onChange={(e) => onSearchChange(e.target.value)}
					className='pl-9'
				/>
			</div>

			<Popover>
				<PopoverTrigger asChild>
					<Button variant='outline' size='sm' className='gap-1.5'>
						<Filter className='size-4' />
						Filters
						{popoverFilterCount > 0 && (
							<Badge
								variant='secondary'
								className='ml-0.5 h-5 min-w-5 justify-center rounded-full px-1.5'
							>
								{popoverFilterCount}
							</Badge>
						)}
					</Button>
				</PopoverTrigger>
				<PopoverContent align='start' className='w-80 space-y-4'>
					<div className='space-y-1.5'>
						<span className='text-xs font-medium text-muted-foreground'>
							Status
						</span>
						<MultiSelect
							key={statusFilter.length === 0 ? 'empty' : 'has-value'}
							options={STATUS_OPTIONS}
							defaultValue={statusFilter}
							onValueChange={onStatusFilterChange}
							placeholder='All statuses'
							compact
							maxCount={1}
							className='w-full'
						/>
					</div>

					<div className='space-y-1.5'>
						<span className='text-xs font-medium text-muted-foreground'>
							Supplier
						</span>
						<MultiSelect
							key={supplierFilter.length === 0 ? 'empty' : 'has-value'}
							options={supplierOptions}
							defaultValue={supplierFilter}
							onValueChange={onSupplierFilterChange}
							placeholder='All suppliers'
							compact
							maxCount={1}
							className='w-full'
						/>
					</div>

					<div className='space-y-1.5'>
						<span className='text-xs font-medium text-muted-foreground'>
							Invoice date
						</span>
						<DateRangeFilter
							value={dateRange}
							onChange={onDateRangeChange}
							label='Invoice'
						/>
					</div>
				</PopoverContent>
			</Popover>

			{hasActiveFilters && (
				<Button
					variant='ghost'
					size='sm'
					onClick={onClear}
					className='text-muted-foreground'
				>
					<X className='size-4 mr-1' />
					Clear all
				</Button>
			)}
		</div>
	);
}
