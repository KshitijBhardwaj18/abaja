'use client';

import { Button } from '@repo/ui/components/button';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from '@repo/ui/components/command';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@repo/ui/components/popover';
import { cn } from '@repo/ui/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';

type Option = { value: string; label: string };

type Props = {
	options: Option[];
	selected: string[];
	onChange: (values: string[]) => void;
	allLabel: string;
	countNoun: string;
	searchPlaceholder: string;
	isLoading?: boolean;
	searchValue?: string;
	onSearchChange?: (value: string) => void;
	onOpenChange?: (open: boolean) => void;
};

export function MultiSelectCombobox({
	options,
	selected,
	onChange,
	allLabel,
	countNoun,
	searchPlaceholder,
	isLoading,
	searchValue,
	onSearchChange,
	onOpenChange,
}: Props) {
	const [open, setOpen] = useState(false);
	const serverMode = onSearchChange !== undefined;
	const selectedSet = new Set(selected);

	const toggle = (value: string) => {
		if (selectedSet.has(value)) {
			onChange(selected.filter((v) => v !== value));
		} else {
			onChange([...selected, value]);
		}
	};

	const triggerLabel =
		selected.length === 0
			? allLabel
			: selected.length === 1
				? (options.find((o) => o.value === selected[0])?.label ??
					`1 ${countNoun}`)
				: `${selected.length} ${countNoun}s`;

	return (
		<Popover
			open={open}
			onOpenChange={(o) => {
				setOpen(o);
				onOpenChange?.(o);
			}}
		>
			<PopoverTrigger asChild>
				<Button
					variant='outline'
					role='combobox'
					aria-expanded={open}
					className='h-9 w-full justify-between font-normal'
				>
					<span
						className={cn(
							'truncate',
							selected.length === 0 && 'text-muted-foreground'
						)}
					>
						{triggerLabel}
					</span>
					<ChevronsUpDown className='ml-2 size-4 shrink-0 opacity-50' />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				className='w-[--radix-popover-trigger-width] p-0'
				align='start'
			>
				<Command shouldFilter={!serverMode}>
					<CommandInput
						placeholder={searchPlaceholder}
						value={searchValue}
						onValueChange={onSearchChange}
					/>
					<CommandList>
						{isLoading ? (
							<div className='p-3 text-sm text-muted-foreground'>Loading…</div>
						) : (
							<CommandEmpty>No results.</CommandEmpty>
						)}
						{selected.length > 0 && (
							<CommandItem value='__clear__' onSelect={() => onChange([])}>
								<span className='mr-2 size-4' />
								Clear ({selected.length})
							</CommandItem>
						)}
						<CommandGroup>
							{options.map((o) => (
								<CommandItem
									key={o.value}
									value={serverMode ? o.value : o.label}
									onSelect={() => toggle(o.value)}
								>
									<Check
										className={cn(
											'mr-2 size-4',
											selectedSet.has(o.value) ? 'opacity-100' : 'opacity-0'
										)}
									/>
									{o.label}
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
