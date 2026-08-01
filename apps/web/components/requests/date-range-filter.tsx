'use client';

import { Button } from '@repo/ui/components/button';
import { Calendar } from '@repo/ui/components/calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { cn } from '@repo/ui/lib/utils';
import { format, subDays, subMonths } from 'date-fns';
import { CalendarRange } from 'lucide-react';
import * as React from 'react';
import type { DateRange as RdpRange } from 'react-day-picker';

/** A date selection. Empty strings mean "no bound". A single day is `from === to`. */
export type DateRange = { from: string; to: string };

export const emptyRange: DateRange = { from: '', to: '' };

export const hasRange = (r: DateRange) => Boolean(r.from || r.to);

// -- Date <-> 'YYYY-MM-DD' helpers (local, timezone-safe) --
const toKey = (d: Date) => format(d, 'yyyy-MM-dd');
const fromKey = (s: string): Date | undefined => {
	if (!s) return undefined;
	const [y, m, d] = s.split('-').map(Number) as [number, number, number];
	return new Date(y, m - 1, d);
};

// -- Quick-select presets --
// Financial year runs Apr 1 -> Mar 31. FY start year is the calendar year when
// the month is April or later, otherwise the previous calendar year.
function fyBounds(ref: Date, offsetYears = 0): { from: Date; to: Date } {
	const startYear =
		(ref.getMonth() >= 3 ? ref.getFullYear() : ref.getFullYear() - 1) +
		offsetYears;
	return {
		from: new Date(startYear, 3, 1),
		to: new Date(startYear + 1, 2, 31),
	};
}

type Preset = {
	key: string;
	label: string;
	range: (now: Date) => { from: Date; to: Date };
};

const PRESETS: Preset[] = [
	{ key: 'today', label: 'Today', range: (n) => ({ from: n, to: n }) },
	{
		key: 'last7',
		label: 'Last 7 days',
		range: (n) => ({ from: subDays(n, 6), to: n }),
	},
	{
		key: 'last30',
		label: 'Last 30 days',
		range: (n) => ({ from: subDays(n, 29), to: n }),
	},
	{
		key: 'last3m',
		label: 'Last 3 months',
		range: (n) => ({ from: subMonths(n, 3), to: n }),
	},
	{ key: 'fy', label: 'Current FY', range: (n) => fyBounds(n) },
	{ key: 'lastfy', label: 'Last FY', range: (n) => fyBounds(n, -1) },
];

function triggerLabel(value: DateRange): string {
	const f = fromKey(value.from);
	const t = fromKey(value.to);
	if (f && value.from === value.to) return format(f, 'd MMM yyyy'); // single day
	if (f && t) {
		const sameYear = f.getFullYear() === t.getFullYear();
		return `${format(f, sameYear ? 'd MMM' : 'd MMM yyyy')} - ${format(t, 'd MMM yyyy')}`;
	}
	if (f) return `From ${format(f, 'd MMM yyyy')}`;
	if (t) return `Until ${format(t, 'd MMM yyyy')}`;
	return 'All dates';
}

/**
 * Date filter for the standard list toolbar. Opens a popover with quick-select
 * presets and a two-month calendar. Selection is intuitive: the first click
 * picks a single day; a second click extends it into a range; clicking again
 * starts over. No modes to reason about.
 */
export function DateRangeFilter({
	value,
	onChange,
	label = 'Date',
	className,
}: {
	value: DateRange;
	onChange: (next: DateRange) => void;
	label?: string;
	className?: string;
}) {
	const [open, setOpen] = React.useState(false);
	const active = hasRange(value);

	const selected: RdpRange | undefined = React.useMemo(() => {
		const from = fromKey(value.from);
		const to = fromKey(value.to);
		return from ? { from, to: to ?? from } : undefined;
	}, [value.from, value.to]);

	// First click -> single day; second (different) click -> range; third -> reset.
	const handleDay = (day: Date) => {
		const key = toKey(day);
		if (!value.from || value.from !== value.to) {
			onChange({ from: key, to: key }); // nothing yet, or a range existed -> fresh single day
			return;
		}
		// exactly one day selected -> extend into an ordered range
		onChange(
			value.from <= key
				? { from: value.from, to: key }
				: { from: key, to: value.from }
		);
	};

	const applyPreset = (p: Preset) => {
		const { from, to } = p.range(new Date());
		onChange({ from: toKey(from), to: toKey(to) });
	};

	// Which preset (if any) the current value matches - highlighted in the list.
	const activePreset = React.useMemo(() => {
		if (!active) return null;
		const now = new Date();
		return (
			PRESETS.find((p) => {
				const { from, to } = p.range(now);
				return toKey(from) === value.from && toKey(to) === value.to;
			})?.key ?? null
		);
	}, [active, value.from, value.to]);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<div
				className={cn(
					'flex h-9 items-center rounded-md border bg-background text-sm',
					active && 'border-primary/40',
					className
				)}
			>
				<PopoverTrigger asChild>
					<button
						type='button'
						className='flex h-full items-center gap-2 px-2.5 outline-none'
						aria-label={`Filter by ${label.toLowerCase()} date`}
					>
						<CalendarRange className='size-4 shrink-0 text-muted-foreground' />
						<span
							className={cn(active ? 'font-medium' : 'text-muted-foreground')}
						>
							{triggerLabel(value)}
						</span>
					</button>
				</PopoverTrigger>
			</div>

			<PopoverContent
				align='start'
				className='max-h-[85vh] w-auto overflow-y-auto p-0'
			>
				<div className='flex flex-col sm:flex-row'>
					<div className='flex flex-col gap-0.5 border-b p-2 sm:w-40 sm:border-b-0 sm:border-r'>
						<span className='px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
							Quick select
						</span>
						{PRESETS.map((p) => (
							<button
								key={p.key}
								type='button'
								onClick={() => applyPreset(p)}
								className={cn(
									'rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
									activePreset === p.key &&
										'bg-accent font-medium text-accent-foreground'
								)}
							>
								{p.label}
							</button>
						))}
					</div>

					<Calendar
						mode='range'
						numberOfMonths={2}
						// Hide leading/trailing days from adjacent months - otherwise the
						// same date (e.g. today) appears in two month grids and both get
						// highlighted, which reads as two selections.
						showOutsideDays={false}
						defaultMonth={fromKey(value.from) ?? new Date()}
						selected={selected}
						onDayClick={handleDay}
						// selection is driven by onDayClick; keep onSelect a no-op so the
						// calendar stays fully controlled by `selected`.
						onSelect={() => {}}
						className='p-3'
					/>
				</div>

				<div className='flex items-center justify-between border-t px-3 py-2'>
					<Button
						variant='ghost'
						size='sm'
						className='h-7 text-muted-foreground'
						disabled={!active}
						onClick={() => onChange(emptyRange)}
					>
						Clear
					</Button>
					<Button size='sm' className='h-7' onClick={() => setOpen(false)}>
						Done
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
