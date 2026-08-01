'use client';

import { DesignationNameEnum } from '@repo/enums';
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
import { useAuth } from '@/contexts/AuthContext';
import { useRequisitionFilterOptionsQuery } from '@/queries';
import { type DateRange, DateRangeFilter } from './date-range-filter';
import { REQUISITION_STATUS_CONFIG } from './requisition-status-config';

const STATUS_OPTIONS = Object.entries(REQUISITION_STATUS_CONFIG).map(
	([value, cfg]) => ({
		value,
		label: cfg.label,
	})
);

interface RequestsFiltersProps {
	search: string;
	onSearchChange: (v: string) => void;
	statusFilter: string[];
	onStatusFilterChange: (v: string[]) => void;
	organisationFilter: string[];
	onOrganisationFilterChange: (v: string[]) => void;
	requesterFilter: string[];
	onRequesterFilterChange: (v: string[]) => void;
	handlerFilter: string[];
	onHandlerFilterChange: (v: string[]) => void;
	dateRange: DateRange;
	onDateRangeChange: (v: DateRange) => void;
	onClear: () => void;
}

export function RequestsFilters({
	search,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
	organisationFilter,
	onOrganisationFilterChange,
	requesterFilter,
	onRequesterFilterChange,
	handlerFilter,
	onHandlerFilterChange,
	dateRange,
	onDateRangeChange,
	onClear,
}: RequestsFiltersProps) {
	const { data: filterOptions } = useRequisitionFilterOptionsQuery();
	const user = useAuth();
	const designationName = user?.designation?.name;

	// Status + Organisation are visible to everyone. Handlers is Purchase
	// Head/Procurement Handler only. Requesters is everyone except a
	// Requester themself (who only needs Status + Organisation).
	const showHandlerFilter =
		designationName === DesignationNameEnum.PURCHASE_HEAD ||
		designationName === DesignationNameEnum.PROCUREMENT_HANDLER;
	const showRequesterFilter = designationName !== DesignationNameEnum.REQUESTER;

	// Count of filters living inside the Filters popover (search stays outside
	// it, always visible, so it isn't part of this badge).
	const popoverFilterCount =
		statusFilter.length +
		organisationFilter.length +
		(showHandlerFilter ? handlerFilter.length : 0) +
		(showRequesterFilter ? requesterFilter.length : 0) +
		(dateRange.from || dateRange.to ? 1 : 0);

	const hasActiveFilters = !!search || popoverFilterCount > 0;

	// Only organisations/requesters/handlers that actually have at least one
	// requisition (matching what this user can see) show up here - never the
	// full master-data list, and never a hardcoded set, so a newly added
	// requester/handler appears the moment they raise or get assigned one.
	const organisationOptions = (filterOptions?.organisations ?? []).map((o) => ({
		value: o.id,
		label: o.name,
	}));
	const requesterOptions = (filterOptions?.requesters ?? []).map((r) => ({
		value: r.id,
		label: r.name,
	}));
	const handlerOptions = (filterOptions?.handlers ?? []).map((h) => ({
		value: h.id,
		label: h.name,
	}));

	return (
		<div className='flex items-center gap-3 flex-wrap'>
			<div className='relative w-64'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
				<Input
					placeholder='Search number, category, requester...'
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
							Organisation
						</span>
						<MultiSelect
							key={organisationFilter.length === 0 ? 'empty' : 'has-value'}
							options={organisationOptions}
							defaultValue={organisationFilter}
							onValueChange={onOrganisationFilterChange}
							placeholder='All organisations'
							compact
							maxCount={1}
							className='w-full'
						/>
					</div>

					{showHandlerFilter && (
						<div className='space-y-1.5'>
							<span className='text-xs font-medium text-muted-foreground'>
								Handler
							</span>
							<MultiSelect
								key={handlerFilter.length === 0 ? 'empty' : 'has-value'}
								options={handlerOptions}
								defaultValue={handlerFilter}
								onValueChange={onHandlerFilterChange}
								placeholder='All handlers'
								compact
								maxCount={1}
								className='w-full'
							/>
						</div>
					)}

					{showRequesterFilter && (
						<div className='space-y-1.5'>
							<span className='text-xs font-medium text-muted-foreground'>
								Requester
							</span>
							<MultiSelect
								key={requesterFilter.length === 0 ? 'empty' : 'has-value'}
								options={requesterOptions}
								defaultValue={requesterFilter}
								onValueChange={onRequesterFilterChange}
								placeholder='All requesters'
								compact
								maxCount={1}
								className='w-full'
							/>
						</div>
					)}

					<div className='space-y-1.5'>
						<span className='text-xs font-medium text-muted-foreground'>
							Requested date
						</span>
						<DateRangeFilter
							value={dateRange}
							onChange={onDateRangeChange}
							label='Requested'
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
