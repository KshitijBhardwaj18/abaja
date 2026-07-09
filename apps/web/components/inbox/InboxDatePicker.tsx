'use client';

import { Button } from '@repo/ui/components/button';
import { Calendar } from '@repo/ui/components/calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { format, subDays, subMonths } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';

type Props = {
	value: DateRange | undefined;
	onChange: (range: DateRange | undefined) => void;
};

const PRESETS: { label: string; getRange: () => DateRange }[] = [
	{
		label: 'Today',
		getRange: () => ({
			from: startOfDay(new Date()),
			to: endOfDay(new Date()),
		}),
	},
	{
		label: 'Last 7 days',
		getRange: () => ({
			from: startOfDay(subDays(new Date(), 6)),
			to: endOfDay(new Date()),
		}),
	},
	{
		label: 'Last 30 days',
		getRange: () => ({
			from: startOfDay(subDays(new Date(), 29)),
			to: endOfDay(new Date()),
		}),
	},
	{
		label: 'Last 3 months',
		getRange: () => ({
			from: startOfDay(subMonths(new Date(), 3)),
			to: endOfDay(new Date()),
		}),
	},
];

function startOfDay(d: Date) {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}
function endOfDay(d: Date) {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function InboxDatePicker({ value, onChange }: Props) {
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState<DateRange | undefined>(value);

	const label =
		value?.from && value?.to
			? `${format(value.from, 'MMM d')} – ${format(value.to, 'MMM d')}`
			: value?.from
				? format(value.from, 'MMM d, yyyy')
				: 'All dates';

	const apply = (range: DateRange | undefined) => {
		onChange(range);
		setOpen(false);
	};

	return (
		<Popover
			open={open}
			onOpenChange={(o) => {
				setOpen(o);
				if (o) setDraft(value);
			}}
		>
			<PopoverTrigger asChild>
				<Button
					variant='outline'
					className='h-9 justify-start gap-2 rounded-lg font-normal'
				>
					<CalendarDays className='size-4' />
					{label}
				</Button>
			</PopoverTrigger>
			<PopoverContent className='w-auto p-0' align='end'>
				<div className='flex'>
					<div className='flex w-40 flex-col gap-1 border-r p-2'>
						<span className='px-2 py-1 text-xs font-medium uppercase text-muted-foreground'>
							Quick select
						</span>
						{PRESETS.map((preset) => (
							<Button
								key={preset.label}
								variant='ghost'
								size='sm'
								className='justify-start font-normal'
								onClick={() => apply(preset.getRange())}
							>
								{preset.label}
							</Button>
						))}
						<Button
							variant='ghost'
							size='sm'
							className='justify-start font-normal text-muted-foreground'
							onClick={() => apply(undefined)}
						>
							All dates
						</Button>
					</div>
					<div className='p-2'>
						<Calendar
							mode='range'
							selected={draft}
							onSelect={setDraft}
							numberOfMonths={2}
							autoFocus
						/>
						<div className='flex justify-end gap-2 border-t p-2'>
							<Button
								variant='ghost'
								size='sm'
								onClick={() => {
									setDraft(undefined);
									apply(undefined);
								}}
							>
								Clear
							</Button>
							<Button
								size='sm'
								disabled={!draft?.from}
								onClick={() =>
									apply(
										draft?.from
											? {
													from: startOfDay(draft.from),
													to: endOfDay(draft.to ?? draft.from),
												}
											: undefined
									)
								}
							>
								Done
							</Button>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
