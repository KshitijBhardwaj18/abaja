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
	value: string;
	valueLabel?: string;
	onChange: (value: string) => void;
	placeholder: string;
	searchPlaceholder: string;
	isLoading?: boolean;
	disabled?: boolean;
	searchValue?: string;
	onSearchChange?: (value: string) => void;
	onOpenChange?: (open: boolean) => void;
	className?: string;
};

export function SingleSelectCombobox({
	options,
	value,
	valueLabel,
	onChange,
	placeholder,
	searchPlaceholder,
	isLoading,
	disabled,
	searchValue,
	onSearchChange,
	onOpenChange,
	className,
}: Props) {
	const [open, setOpen] = useState(false);
	const serverMode = onSearchChange !== undefined;

	const label =
		options.find((o) => o.value === value)?.label ?? valueLabel ?? '';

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
					disabled={disabled}
					className={cn(
						'h-8 w-auto min-w-40 justify-between font-normal',
						className
					)}
				>
					<span className={cn('truncate', !value && 'text-muted-foreground')}>
						{label || placeholder}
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
						<CommandGroup>
							{options.map((o) => (
								<CommandItem
									key={o.value}
									value={serverMode ? o.value : o.label}
									onSelect={() => {
										onChange(o.value);
										setOpen(false);
									}}
								>
									<Check
										className={cn(
											'mr-2 size-4',
											value === o.value ? 'opacity-100' : 'opacity-0'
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
